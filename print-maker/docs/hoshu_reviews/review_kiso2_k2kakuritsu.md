I re-solved the 確率 part and found **0 wrong answers**, but there are a few real problems to fix. The biggest: in the 玉 step, two items in one block often describe the same event (22 of 40 blocks, and twice on the printed sheet 5). The 「少なくとも」 step also uses 5×5 = 25, which no 例 shows, and the 3-coin and 玉 tree figures are cramped.

## 1. Summary
10 generators seen / 114 items solved by hand before looking at the answers (26 blocks, seeds 31337–31339), plus about 75 sheet items checked against the answer views / 2160 items checked mechanically (seeds 1000–1039 for every generator: 240 items for each of the eight 6-item steps, 120 each for `not` and `atleast`) / **0 WRONG**.

The script built the expected box order from each question's text and compared the whole 「順に …」 sequence. It found 0 mismatches and no unreduced final answer. Step 1 (`basic`) never needs 約分 (gcd is always 1). No box follows a minus sign. `check.cjs` ends with 「✓ まちがいなし」.

## 2. Problems
| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WORDING (same problem twice) | ball2 | 31338, default sheet 5, seed 1; 22 of 40 blocks | When the bag has only one ball of one colour, two items are the same event. Seed 31338 (1) 「1 回目が白玉，2 回目が赤玉になる確率」 = (6) 「1 回目が白玉になる確率」, and the 解説 lists the same outcomes. The printed sheet 5 has two such pairs: ③ 「1 回目が赤玉，2 回目が白玉」 = ⑤ 「2 回目が白玉」, and ④ = ⑥. | Add a distinctness guard on the outcome sets, not on the text. |
| SCOPE | atleast | 31338, 1; 18 of 40 blocks | Item (3) 「さいころ 2 個で，少なくとも 1 つは 2 の目」 needs 「どちらも 2 以外 5×5=25 通り」. The 例 and both fill-ins only show a complement of exactly 1 outcome, and 5×5 is taught nowhere (step 7 uses the table). | Draw only 1-outcome complements (硬貨 4 回), or make the dice form a fill-in with 「どちらも 2 以外は $5\times 5=\ana$ 通り」. |
| WORDING (copy of 例) | atleast | all | The fill-ins are the same in every seed. Fill-in (2) 「硬貨 3 回で，少なくとも 1 回は裏」 is the 例 with 表 and 裏 swapped (same 8, 1, 7/8). | Replace (2) with 「硬貨 2 回で裏」 or 「4 回」. Vary the fill-ins. |
| WORDING (copy of 例) | ball2 | 1 (bag 赤1 白2), 11 of 40 blocks | 「2 回とも白玉が出る確率」 is the 例 「赤1，赤2，白 … 2 回とも赤玉」 with the colours swapped. | Exclude this item for that bag. |
| SCOPE (weak) | not | all | The only practice item, 「赤玉 6 個，白玉 5 個の袋で，赤玉が出ない確率」, needs p from counts, which the 例 does not show. With two colours a student just counts the white balls (5/11) and never uses 1 − p. | Use 3 colours or a die (「6 の目が出ない」), and show the count in the 解説. |
| FIGURE | coin3, ball2 | all | The trees are too cramped (details below the table). | Enlarge the trees (u ≈ 32, sz 14), leave a gap between groups and between each line end and its label. |
| LEVEL | range | all | All 6 items are 0 or 1 by the pattern 「N の目 → 0, N 以下 → 1」 with N ≥ 7 (9–13 の目, 7/9–12 以下), so no item needs thought. 「13 の目」 also reads oddly. | Add boundary items (「6 以下」 = 1, 「7 以上」 = 0, 「1 から 6 のどれか」) and one ordinary item (「3 以下」 = 1/2) so the student has to decide. |
| LAYOUT | coin2, coin3, ball2, basic | all | In fill-in (1), 「あてはまるのは □ 通り」 wraps so 「り」 stands alone on the next line, on every tree sheet. Fill-in (2) says 「あてはまる □ 通り」 without のは. In basic, 「全部で 5+4+2 = □」 wraps, leaving 「（通り）。」 alone on the next line. | Use the same short wording in both fill-ins, e.g. 「あてはまる出方は □ 通り」. Keep 通り on the box's line. |
| LAYOUT (answer view) | sheets 2, 4, 5 | default shots | Sheet 4's answer view printed as **3 pages** (check.cjs says 2p), each page about ⅓ empty. Sheets 2 and 5 take 2 pages with about 20% empty on page 1. The last line of the 少なくとも-dice 解説 is shrunk to a tiny font. | Drop the repeated first 解説 line (「樹形図の右はしの数が，出方の数。」 / 「さいころの目の出方は 1，…，6 の 6 通り。」), or accept a 2-page key. |
| WORDING | sheet 3 title | – | 「樹形図と 1 − p」: p is never introduced on the sheet. | Rename to 「樹形図と起こらない確率」. |
| WORDING (variety) | reduce | 31338; 7 of 40 blocks | Three items have the same answer 1/2 (6/12, 4/8, 3/6). | Limit repeats of one value. |

FIGURE details (the coin3 and ball2 trees):
- **3-coin tree:** leaves are font 12 (the 2-coin tree uses 14). The 8 leaves form one column about 26 px apart, and the 裏/表 of neighbouring groups almost touch. The tree uses about ⅕ of the page width.
- **玉 tree:** 「赤1」 「赤2」 「白1」 touch both the incoming line and the outgoing lines, and the leaves nearly touch the line ends.

## 3. Sheets
- **Question view:** sheets 1, 3 and 5 are each one clean page (sheet 1 is about 25% empty). Sheets 2 and 4 are one page per check.cjs, but I did not shoot their question views.
- **Order:** easy to hard within each step.
- **Writing space:** every practice item has 余白0mm. That is fine for counting, but leaves no room for 約分 or for 「5+4+2」 in step 1.
- **Answer views:** all answers and 解説 agree. The keys are long (2–3 pages) with large gaps.
- **No しあげ on any sheet.** Probability gives no practice in choosing the method (樹形図 vs 表 vs counting). Sheet 1 (81–83% full) has room for a row of 3 mixed items.

## 4. Not checked
- I did not shoot the question views of sheets 2 and 4.
- Sheet shots without `--seed` showed different instances in the question and answer views (sheet 5: bag 赤2白1 vs 赤1白2). This looks like the shot tool picking a new seed each call, not a mismatch in the real print. I could not confirm that without `build.cjs`, which I was not allowed to run.
- I did not read the generator source (no mismatch needed it).

## 5. Judgement
**Is each step small enough for a weak student?**
1. basic: yes.
2. reduce: yes.
3. dice1: yes; 「5 の約数」 is unusual but fine.
4. coin2: yes.
5. coin3: yes. Its 例 (3/8) shows no 約分 although 3 of the 6 items need it; earlier steps taught it, so this is OK.
6. not: the step is small, but the practice is too thin and is the wrong type.
7. dice2_sum: yes.
8. range: too trivial (see the table).
9. ball2: the biggest jump (もどさない + telling same colours apart + a 3-branch tree). It is acceptable because the tree is printed, but with the 赤白青 bag it never practises 赤1/赤2.
10. atleast: OK apart from the dice form.

**The fixed steps**
- coin2: keep. The outcome space is tiny, and a shuffled 6-item set is fine.
- coin3: keep. Optionally vary two items, e.g. 「裏が 2 回」 or 「表が 2 回以上」.
- range: change (see the table).
- ball2: it is not really fixed (3 bags, 16 forms), but it needs the same-event guard. Change.
- atleast: change. The fill-ins never vary and fill-in (2) copies the 例.

**Coverage.** もどす (with replacement) can be skipped at the basic level. What is missing and is a staple of 中2 基本 is **「同時に 2 個取り出す／2 人を選ぶ」**, counting without order (e.g. 赤3白2 → 10 通り). I would use the thin `range` step's slot for it and move the 0/1 idea into dice1 as one or two items.

**The author's doubts**
- **No しあげ:** keep. Space really is short; optionally add a 3-item mixed row on sheet 1.
- **Only one practice item in steps 9 and 10:** change. Make them 1 fill-in + 2 practice. This costs no space, and fill-in (2) of atleast only copies the 例 anyway.
- **Item mix / coverage:** keep the 2 + 4 layout (it holds in all of steps 1–8). Keep dropping the dice product table. Change coverage: add 「同時に 2 個」 (see above).
- **Figures small and tight:** change. Confirmed in the images; enlarge them.
- **Answer view not inspected:** I inspected it. Content is correct; it is 2 pages (sheet 4: 3 pages in one shot). Keep, or shorten the 解説.
- **Step order (1 − p before 0/1):** change if it fits. 「必ず起こる＝1」 should come before 1 − p, e.g. put `range` next to `dice1`. Re-check page fit with `check.cjs`.
- **Dead code:** change (cleanup only); it does not affect the sheets.

My notes and the checking script are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso2_k2kakuritsu/ (notes.md, chk.py).
