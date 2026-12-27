I re-solved all of kiso1_k1hirei and found **no wrong answers**. The serious problem is the `graph_read` figure: the line labels can't be matched to their lines, so a student can't tell which line a question means. That is a figure fault, not a wrong answer, and it needs fixing before the sheets go out. `check.cjs --unit kiso1_k1hirei` ends 「✓ まちがいなし」, but it doesn't catch any of the problems below.

## 1. Summary
10 generators seen / 84 items solved by hand (2 seeds each, seeds 31337–31338, answers noted before I looked at the author's) / 1,260 items checked by script (30 seeds each, seeds 500–529) / **number of WRONG answers: 0**

- **By script, per generator:** coord_read 120, coord_plot 90, prop_a 180, prop_eval 180, prop_table 120, graph_draw 90, graph_read 120, inv_a 120, inv_table 120, range 120.
- **What the script checked:**
  - every answer and every fill-in box order;
  - for the tables, every cell (constant y÷x or x·y), x values ascending, no x=0, and that the fill-in uses a known pair;
  - for the coordinate items, that the 右/左/上/下 words and the printed minus signs match the point;
  - that every point and line point is on the grid;
  - for `graph_read`, that each line has a dot on a lattice point and no two lines have the same slope;
  - for `range`, the inequality signs and end points.
- **Hand checks:** every 解説 line I read was true and ended at the answer. The answer views of `coord_plot` and `graph_draw` show the right points and lines.

## 2. Problems

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| AMBIGUOUS / FIGURE | graph_read | all (31337, 31338, sheet 4) | The 4 line labels sit side by side, away from the ends of the lines: 「イエ」「エイ」「アエ」 at the top, 「アウ」 at the bottom. The two top lines are always y=2x and y=3x (all 30 seeds checked). They leave the grid one cell apart, so you can only guess which label is which from left/right order. In 31337, 「ウ」 is nearer the end of y=−x than the end of y=−2x. On sheet 4, 「イ」 is drawn across the y=−x line at the right edge and is partly cut off. The lines also cross the y-axis tick labels 1–3 and the origin. | Put each label right at its own line's end, or on the line next to its dot. Never let two labelled lines leave the same edge within 1–2 cells. Or name the lines by their dot (「点 (2,6) を通る直線」). |
| FIGURE | coord_read, coord_plot, graph_draw, graph_read | all | The label O runs into the x tick "1" and prints like 「C1」. The negative x labels run together: 「−6−5−4−3−2−1」. The x-axis −1 and the y-axis −1 are printed on the same spot. Grid cells are about 2.8 mm when printed: hard for weak students to plot on or read. | Move O to the lower left of the origin. Label every 2nd tick, or drop −1 on one axis. Make the cells bigger (for example range ±5 with larger cells). |
| FIGURE | coord_read | sheet 1 (and any point on an axis) | Point D(0,−2) is drawn on the y-axis and covers the tick label 「−2」. | Skip tick labels where a point sits, or move the axis labels aside. |
| SCOPE (step gap) | prop_table, inv_table | all, items (3)(4) | Items (3)(4) always need x found from y, e.g. 「$y=2$ のとき $2=2\times x$ より $x=1$」. The 例 and both fill-in items only find y from x. The inv_table ポイント mentions $x=a\div y$, but nothing shows how to use it. | Add a second 例 that finds x from y. Or make fill-in (2) leave an x cell blank. |
| WORDING | coord_plot | all, (1)(2) | (1)(2) only ask for the boxes (「右へ□，下へ□ の点」), but the 解説 says 「点をかき，A と書く」, and A and B are drawn in the answer figure. | Add 「…を図にかき入れなさい」 to (1)(2), or drop the plotting from their 解説. |
| WORDING | coord_read, coord_plot | e.g. 31337 D(5,0), 31338 D(−4,0) | The 解説 says 「縦へは 0」「横へは 0」, which reads oddly. | Use 「上下には進まない（y 座標は 0）」. |
| WORDING | inv_table | all (3)(4) | 「空欄は $y=\frac{18}{x}$（つまり $x=a\div y$）を使って」 mixes the letter a with the number. It says x=a÷y, then the next line uses y=18÷3. | Use 「$x\times y=18$ を使って」, then 18÷3 and 18÷2. |
| LAYOUT | coord_read | all (3)(4) | The question prints 「C( □， □ )」 with text box marks, and there is a separate 答 box as well. | Keep only one of them. |
| WORDING | inv_a | e.g. 31337 (4) | The 解説 goes from a=−4 straight to 「$y=-\frac{4}{x}$」. The ポイント only shows $y=\frac{a}{x}$. | Add one line: 「a が負なら $y=-\frac{4}{x}$ と書く」. |
| LAYOUT (minor) | prop_table, inv_table | all | Table headers are an upright bold "x"/"y", not italic like the text. 「順に」 for (3)(4) is in column order, and the blanks have no numbers. It is consistent in all 240 instances. | Use italic x, y. Optionally number the blanks ア, イ. |

## 3. Sheets
- **Page count:** all 5 sheets are 1 page in the question view. Sheets 1, 3 and 4 run to 2 pages with answers.
- **Order:** the problem order follows the steps.
- **Sheet 1:** the read figure and the plot items use different points, so the first figure does not give away the plot answers.
- **Writing space:** enough everywhere. Sheet 5 leaves about a fifth of the page empty.
- **Hand-out readiness:**
  - Sheets 2, 3 and 5: a teacher could hand them out as they are.
  - Sheet 4: not without fixing the `graph_read` labels.
  - Sheet 1: needs the small-figure and tick-label fix first.
- **Sheet 5 title:** 「反比例の表と変域」 is fine, though the 変域 part is about proportion (比例).

## 4. Not checked
- I did not shoot the answer view of the 5 sheets themselves (tool-call budget). I did shoot the answer views of `coord_plot` and `graph_draw` per generator.
- Sheet 2 was not shot. Its items are text only and were checked from the dumps.
- I did not check the printed size against a real printer, so the 2.8 mm cell size is estimated from the page width.

## Judgement on the author's points
- **Small figures / O touching "1": change.** Not only O: the negative tick labels run together and the two −1 labels sit on the same spot. Fix them, and make the cells bigger if the page allows.
- **graph_draw always x=2; graph_read always uses 2x and 3x: change for graph_read.** Always having 2x and 3x is what causes the label confusion at the top. Keeping x=2 for graph_draw is acceptable.
- **inv_a box inside the fraction looks tall: keep.** It prints and can be read. Just make sure the answer box for (3)(4) is tall enough for a fraction.
- **Repeating a in a second box (`y=□×4=□`): keep.** It is a good small step for weak students.
- **range has no 0 end point and no inverse-proportion range: keep.** Fine for this step. The sign templates and end points were correct in all 120 checked items.
- **prop_a 3-line fill-in looks unpolished: keep.** It reads acceptably.
- **Used a heredoc once (process): keep as noted.** Nothing in this part showed a side effect.
- **Not mentioned by the author, add:** the `graph_read` label ambiguity, the x-from-y step gap in the tables, and the `coord_plot` (1)(2) wording.

My answer notes and the check script are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso1_k1hirei/` (`notes.md`, `chk.py`, plus the screenshots).
