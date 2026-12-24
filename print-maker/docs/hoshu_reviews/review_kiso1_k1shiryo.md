## Review: kiso1_k1shiryo (中1・データの活用, track K)

I found no wrong answers. All 10 generators and 5 sheets were checked: 20 instances solved by hand (2 seeds per generator, 46 items), every item of the 5 sheets re-solved, and 400 more instances checked by script (40 per generator, seeds 777–816). The script found 0 problems, and `check.cjs` reports ✓ for all 5 sheets.

I wrote all hand answers into `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso1_k1shiryo/notes.md` before opening the answers. Every one matched `a`, and every 解説 line is true for its instance and ends at `a`.

### What the script confirmed for all 400 instances
- **Tables:** class widths are all equal with no gaps between classes, and the 合計 column equals the sum of the 度数.
- **Most frequent class:** there is always exactly one, so 「度数がいちばん多い階級」 has one answer.
- **階級値:** always an integer; the 5-wide cm tables appear only in `read` and `cum`, never in `mid`.
- **相対度数 (`rel`):** totals are 20, 25 or 50, so every class gives a decimal with at most 2 places.
- **度数 from 相対度数 (`rel_back`):** the 相対度数 add up to exactly 1, and 合計 × 相対度数 is always a whole number.
- **累積度数・累積相対度数:**
  - the numbers printed in the fill-in sums match the table;
  - the number of terms matches the class asked;
  - the last value equals the total, or 1.
- **平均値:** always an integer.
- **中央値:** both odd and even counts appear (4 and 6, 5 and 7 values). The data never has repeated values, the median is always an integer, and the printed 「(a+b)÷2」 is always the true middle pair.
- **最頻値:** always unique and always repeated.
- **範囲:** always correct.
- **`prob`:** the relative frequencies are 2-place decimals and move towards the 2000-throw value, never more than 0.1 away from it.

### Problems (none wrong; most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WORDING (gives the answer away) | kiso1_shiryo_prob | 31338 (and 9 of 40 seeds) | The 【例】 says 「相対度数が 0.4 に近づく → 上向きになる確率は 0.4 くらい」. When the data also converge to 0.4, the 【例】 is the answer to (4) 「確率はおよそいくつ」, and it gives (5) almost directly. | Use a value in the 【例】 that the generator never produces (e.g. 0.3), or leave 0.4 out of the generator's range. |
| WORDING (missing step) | kiso1_shiryo_prob | all | (4) depends on the 2000-throw relative frequency (1200÷2000), but no item asks the student to work it out. (1)–(3) cover only 100, 500 and 1000 throws. A weak student may answer 0.61 or 0.59 (the 1000-throw value). | Make (3) or a new item 「2000 回投げたときの相対度数」, or start the 解説 of (4) with 「2000 回では 1200÷2000=0.6」. |
| LEVEL (redundant item) | kiso1_shiryo_mid | 31337 (9 of 40 seeds) | (3) 「50 kg以上 60 kg未満の階級の階級値」 and (4) 「度数がいちばん多い階級の階級値」 ask about the same class, so both answers are 55 kg. | When choosing the class for (3), skip the most frequent class. |
| LEVEL (redundant item) | kiso1_shiryo_read | 8 of 40 seeds | (2) asks the 度数 of the most frequent class, which half-answers (3). | When choosing the class for (2), skip the most frequent class. |
| LEVEL (little variety) | kiso1_shiryo_rel / rel_back | 31338 (20 of 40 seeds have repeated answers) | In seed 31338, items (1), (2) and (3) are all 3÷20 = 0.15. | Prefer classes with different 度数. |
| LAYOUT | hoshu_kiso1_shiryo_4 ⑦⑧ (kiso1_shiryo_median (1)(2)) | sheet | The box for the sorted list (「小さい順に並べると □」) is about as wide as 2–3 numbers, but the student must write 4–5 numbers such as 「7, 9, 10, 14, 15」. | Widen the box (about 5 numbers wide), or give 5 small boxes. |
| WORDING (minor) | kiso1_shiryo_cumrel (4) | all | The ポイント says 「いちばん大きい階級では 1 になる」, so (4), which asks about the largest class, is answered in the ポイント. This is acceptable as reinforcement. | Optional: ask about a middle class in (4), and keep the "= 1" fact in the 解説 【注意】. |

### The sheets
- All 5 sheets fit on one page (`check.cjs` puts the last page at 81–89% full). Their answer views run to two pages.
- Nothing is clipped or overlapping, and the order follows the steps: read → 階級値 → 相対度数 → 累積 → 平均・中央値 → 最頻値・範囲・確率.
- Writing space is enough except for the narrow sorted-list box on sheet ④.
- I re-solved every item on sheets ①–⑤ and every item in the answer views of ③, ④ and ⑤; all were correct.
- The fixed-looking heading 「度数の合計が 25 人の…」 in the presets output is not a mismatch. The heading comes from the `rel_back` block itself (the preset holds only `{ block: 'kiso1_shiryo_rel_back' }`), so it always matches the table on the page.
- A teacher could hand these out as they are.

### What I did not check
- Answer views of sheets ① and ② (I checked the generators behind them by hand and by script).
- No histograms appear in this part (all figures are tables), so there was no histogram–text check.
- Mean from a frequency table (階級値×度数) is not in this part at all. That is a scope choice, not an error, but the part does not cover it.

## Judgement
- **Small enough steps:** `read`, `mid`, `rel`, `rel_back`, `cum`, `cumrel`, `mean` and `mode_range`. Each first teaches one formula with a 【例】 that matches the ポイント, then has two fill-in items that show the formula with boxes, then two or four plain items. The decimals are simple: `cumrel` adds at most six 2-place decimals, `rel` and `rel_back` divide or multiply by 20, 25 or 50.
- **Simplify `median`:** sorting 7 values and then picking the middle in one go is the largest jump. The fill-in items scaffold only 4–5 values, and the first even-count item already shows the middle pair. Add one plain 6-value item scaffolded as 「□ 番目と □ 番目」 before the 7-value item, or limit the plain items to at most 6 values.
- **Simplify `prob`:** it has the steepest step. Add the 2000-throw relative-frequency step, and change the 【例】 value as in the table above, so that (4) and (5) follow in small steps.
- **Small fix in `cum`:** the scaffold 「60 kg未満の人の数 ＝ 累積度数は 2+□+9」 is fine. Its 解説 says 「50 kg以上 60 kg未満の階級までの累積度数」, so the link between 「未満」 and the class is only made there. One short sentence in the ポイント, such as 「60 kg未満の人数 = 50 kg以上 60 kg未満の階級までの累積度数」, would help weak students.
