1. Generators seen: 15. Instances solved by hand from the figure: 45 (seeds 31337–31339, all 15 generators), plus the unseen variants (below). Instances checked mechanically: 40 seeds (7000–7039) × 15 = 600, answers only; the 解説 text was read by eye. **WRONG answers: 0.**

Variants I only saw after listing 40 seeds, checked by figure plus script and not solved by hand first: lattice 四角形, ov rectangle ア/イ, ov "ABCD のうち重なっていない部分", hex AMN, hex P (PAB→PDE, PCD→PFA), and three rect_pt forms (PAB+PCD, →PCD, →PDA).

The mechanical checks recompute the answer from the question text (or the figure points for lattice) and test feasibility, for example BE<BC for trap and legs>0 for pyth.

| severity | id | seed | problem | fix |
|---|---|---|---|---|
| FIGURE (answer view) | deg30 (150°) | 7000, 7001 | Confirmed. The "150°" label sits right next to A and lies on top of the red dashed line A–H. The dotted leader of the "12 cm"/"10 cm" label also cuts across the triangle interior. In the question view the label is clear. | Put the 150° label above the arc, or on the left of A. Draw the dim leader outside the triangle. |
| FIGURE | stairs (tier) | 31337, 7000, 7002 | The small "2 cm"/"3 cm" step-width label sits on the vertical outline of the middle step. Its white halo erases part of the line. It is readable but crowded. | Move the label outward or up, away from the corner. |
| WORDING | hex (AME / AMN) | 31337, 7000 | The 解説 says 「△ABC，△CDE，△EFA は…12 cm²」, then 「長方形 ACDF は 72−12×2」. That uses △DEF, which was never named. | Name △DEF, or list △ABC，△DEF，△CDE，△EFA. |
| WORDING | hex (PBC→PEF type) | 31338 | The 解説 says 「長方形の中の点」, but P is only said to be inside the hexagon. The answer is still correct, because the hexagon lies between the parallel lines BC and EF. | Say 「BC と EF の間にある点」. |
| WORDING | rect_tri (4-point) | 31337 | The text says 長方形 ABCD but the draw is a 9×9 square (AB=BC=9). It occurs in 1 of 14 four-point draws in my 40. It is mathematically fine. | Optionally require AB≠BC. |
| SCOPE / FIGURE | pyth | all | The figure shows only the single triangle. The 「4 つ並べて正方形」 idea exists only in words. A strong 6th grader or 中1 can follow the 解説 text, but it is the key insight and is not drawn. | Draw the 4-copies-in-a-square figure in the answer view. |
| AMBIGUOUS-ish (guessable) | pyth | 7003, 7006, 7007, 7009, 7018, 7020 | 9 of 40 draws have whole-number legs (3-4-5, 6-8-10, 9-12-15), so a student can guess the answer without the method. Another 13 of 40 have non-integer areas (e.g. 17.25), which is acceptable. | Exclude Pythagorean-triple draws. |
| LAYOUT | all 5 sheets | – | The answer view (`--view x`) is 2 pages for every sheet, not only sheet 4. Page 1 ends with a large blank area before item 3. The question views are all 1 page. | Accept, or let item 3 flow up if the space is wanted. |

**Judgement on the author's points**
- **`deg30` 150° label:** a real problem (see table).
- **`pyth`:** the arithmetic is right and the 解説 is followable. It needs the figure and the triple exclusion above.
- **`stairs` "2 cm" label:** a real but minor problem.
- **`para_pt` thin triangle:** not a problem. The shaded PAC is thin but clearly visible in all draws I rendered (31337–31339, 7000 series).
- **`ov`/`diff` level:**
  - `ov` at level 3 is fine. The 解説 uses 合同, which is allowed.
  - `diag` is level 3 only in its isosceles-trapezoid and equal-diagonal variants. The variant with AO, OC, BO, OD given is level 2.
  - The `trap` "areas → AD" variant is easier, around level 2.
- **`rect_pt` "find the 4th triangle":** level 2 is acceptable. It is level 3 only for weak classes.
- **`r15` and `hex` 解説 (5–8 lines):** correct and in sensible order. Each line is true for the instance, and the last line reaches `a`. `r15` uses 「外角」 and 「2 つ合わせた長方形の対角線の半分」, which is a bit dense but still 算数 level.
- **Sheet 4 answer view in 2 pages:** applies to all sheets; see the LAYOUT row.

**Sheets**
- Sheet 1 and 4 question views are 1 page: nothing is clipped or overlapping, and the answer boxes and space are adequate.
- Sheets 2, 3 and 5 only had their page counts checked (2290 px = 1 page); I did not open their images.
- Order and level progression (標準 → 応用 → 入試) follow the preset descriptions. `diag` appears on both sheet 2 and sheet 3, with different draws.
- `presets` shows 配点 0 点 and 合計 0 点 for every item. This looks like a hoshu convention, but check it is intended.

**Could not check**
- Sheet 2/3/5 images were not viewed.
- `shot` without `--seed` gives a different random instance for each call, so the question and answer views of the same sheet were different instances. I could not compare a printed question against its own key.
- The dump truncates figure data to 400 characters. I compared the figures with the answers by eye only; the 600 mechanical checks used question text and answers only (plus lattice figure points).
- P-in-hexagon placement and the ov crossing geometry were checked on the rendered seeds only.

Scratch files, including the note of my answers written before looking at the answers, are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/nzukei_menseki/` (`notes.txt`, `chk.py`, `chk2.py`).
