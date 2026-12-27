# Review: kiso2 / k2hakohige (中2・データの分布)

## 1. Summary
I looked at all 10 generators. I solved about 145 items by hand: 2 seeds of every generator, plus the items printed on the sheet images. A script checked 40 seeds of every generator, about 1,760 items, against the answers and every printed intermediate number. **0 wrong answers.**

The 解説 lines I read were all true for their instance and ended at `a`. The quartile method matches the 中2 textbook: split at the median, and leave the median out when the count is odd. Fill-in answers are listed in the same order as their boxes; in `quart_odd` that order is Q2, Q1, Q3. Every histogram total was odd, and every ア〜ウ item had exactly one correct choice. The box-plot figures are drawn to scale: I measured pixel positions on 8 figures.

## 2. Problems (most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| FIGURE | hist | 31337; sheet-5 answer view | The correct choice's median is 1 point from a class edge in 9 of 40 seeds: イ at 79 (31337), イ at 81 (sheet 5). On paper that is under 1 mm, and the ア〜ウ plot is shrunk to 0.62, so its labels are about half text size. In 3 of 40 seeds two choices are nearly the same: 31338 ア median 64, イ 63, same box. | Draw it at full size. Keep every choice's median at least 3 from a class edge and choices at least 5 apart. |
| WORDING (repeat) | read_range | 31337 (4); 31338 (1)(4); sheet-4 answer view ⑥⑧ | 31337 (4) 「2 組の四分位範囲」 is 35−20=15, the same sum as the 【例】 「四分位範囲 35−20=15」. This happens in 15 of 160 items. In 8 of 40 blocks two items are the same sum: 31338 (1) and (4) are both 50−5=45; sheet 4 ⑥ and ⑧ are both 40−25=15 because the two boxes are identical. | Make the four (hi, lo) pairs distinct and different from (45,10) and (35,20). |
| LAYOUT | split, quart_even, quart_odd (practice items) | sheets 2, 3 | The answer is two lists or three quartiles, but there is one small 答 box. On the sheet-3 answer view the key wraps over 2 lines inside the box. There is almost no space to work: sorting plus three medians. | Use labelled boxes: 「前半［　］後半［　］」 / 「第 1 四分位数［　］第 2…［　］第 3…［　］」. Give more `sp`; sheet 2 has 9% free. |
| SCOPE (scaffold) | hist (3) | all | The 【例】 stops at 「→ 3 番目の階級」. It never turns that class into 「70 点以上 80 点未満」 or shows how to pick the box plot whose median line falls in that class, which is exactly what (3) asks. | Extend the 例: 「→ 70 点以上 80 点未満 → 箱の中の線がこの間にある箱ひげ図」. |
| WORDING (give-away) | hist (3) | 31337 | 「中央値は 15 番目の値です。」 prints the answer to the last box of (1). | Drop the sentence. |
| WORDING (repeat) | compare | sheet-5 answer view ③; 4/40 seeds for (1) | Fill-in (1) is the 【例】 (1組 20, 2組 25) in 4 of 40 seeds. In 21 of 80 practice items the question repeats a value already found in the fill-ins: sheet 5 ③ 「中央値が小さいのは」 comes after ① has already found 30 and 20. | Add a guard. Draw practice items only from 最大値・最小値・四分位範囲・第 1／第 3 四分位数. |
| SCOPE | range_iqr | 31337 (2)(4); sheet 3 ⑥⑧ | 31337 (2) 「28.5−13=15.5」 and (4) 22.5; sheet 3 ⑥ 14.5 and ⑧ 16.5. 33 of 160 answers are decimals, in a step that is only subtraction with Q1 and Q3 given. | Choose data so that Q1 and Q3 are whole numbers. |
| WORDING | read | 31338 (4) | The fixed 【例】 「中央値は 30」 is also the answer: 1 組の中央値 = 30. The 【例】's fixed values (10, 30, 35) match the asked value in 31 of 240 cases. | Use 【例】 values off the 5-grid (e.g. 12, 27, 33). |
| WORDING | quart_odd 【例】 | all | It ends 「第 1 四分位数 3，第 3 四分位数 8」 without 第 2 四分位数 5, but every item asks for it. | Add 「第 2 四分位数 5」. |
| WORDING | read_range ポイント | all | 「範囲＝…（ひげ全体の長さ）」 can be read as the two whiskers only, without the box. | 「（左はしから右はしまでの長さ）」 |
| WORDING | hist ポイント | all | 「累積度数」 is not explained. | 「累積度数（左から度数をたした数）」 |
| LAYOUT | read ②, quart_even ⑥, med_odd ①②, read_range ② | sheets 1, 2, 4 | Line breaks inside words: 「第 3 四分位／数は」, 「だか／ら」. 「回」 sits alone on the next line. On sheet 1, med_odd ② (7 boxes) is printed in a smaller font to fit. | Shorten the stems or allow a wider row. |

## 3. Sheets
- **Page and layout:** All 5 sheets are 1 page. `check.cjs`: 94–97%, stable over 200 variants, 「✓ まちがいなし」. Nothing is clipped or overlapping. Easy → hard order is fine, and 「右のヒストグラム」 really is on the right.
- **Dropping しあげ:** acceptable. Two steps already fill a page, and each step has its own practice items. All items stay within what the steps taught.
- **96–97% fill:** acceptable for the page count, but it costs writing space. The quartile practice items (sheets 2 and 3) have only a data line and one small box, which is too little for a weak student.
- **Answer views:** 2 pages each; sheet 3's `--view x` came to 3 pages.
- **Ready to hand out?** Sheets 1 and 4 as they are. Sheets 2 and 3 after the answer-box and space fix. Sheet 5 after the ア〜ウ figure is enlarged.

## 4. Not checked
- I did not look at the answer view of sheet 2 (tool-call budget).
- I did not take separate `--view x` shots per generator. The figure generators' answer views were seen through the sheet 4 and sheet 5 answer views.
- I did not compare notation with the real unit's own hakohige generators.

## 5. Judgement

**Is each step small enough for a weak student?**

| step | small enough? |
|---|---|
| med_odd | yes |
| med_even | yes (the .5 case is shown in its 【例】) |
| split | yes |
| quart_even | yes; fill-in (2) prepares the n=8 averaging |
| quart_odd | borderline but acceptable (sorting, removing the median, halves of 2–4 values); it needs working space |
| range_iqr | yes, almost too trivial since Q1 and Q3 are given; fix the decimals |
| read | yes |
| read_range | yes |
| compare | yes |
| hist | the biggest step; acceptable only once the 【例】 shows the class → box-plot choice |

**The author's doubts:**
- 【例】 shows only whole numbers but a practice item may give .5: **keep**. med_even's 【例】 already teaches .5. Optionally add 「小数になることもある」.
- Boxes holding 1 or 2 in 「大きいのは □ 組」: **keep**. It is a label, not a coefficient.
- split has no odd-count fill-in: **keep**. The note is mistaken: fill-in (2) is an odd case with a 「まん中の値 □ はのぞく」 box.
- read/read_range wording repeats across seeds: **keep** the wording. But **change** the generator so no two items in a block are the same sum and none equals the 【例】 (8/40 blocks, 15/160 items).
- Main box-plot figures readable at 5-steps: **keep**; they are to scale and readable.
- The ア〜ウ plot at 0.62: **change**. Enlarge it and keep medians at least 3 from class edges.
- Sheet 1 has 6 items per step: **keep**. It fits on one page.
- No しあげ: **keep**. Fill at 96–97%: **keep** for the page count, but **change** the quartile answer boxes and working space.

My notes and the checking script are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso2_k2hakohige/` (`notes.md`, `check.py`).
