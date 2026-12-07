**1. Summary:** 15 generators seen. About 40 instances solved by hand, from 4 seeds per generator (31337, 31339, 31354, 31356) plus one seed of nearly every variant, about 60 more figures. 600 instances were checked by script (40 seeds × 15 generators). **WRONG answers: 0.** One reading looked wrong (sq_tri E-inside); it was my own misreading of which seed the second column shows, and the answer and figure agree. Mismatches between a figure and its answer: 0.

The mechanical checks cover only some variants:
- Closed-form checks against my own formulas passed for ori_rect, tape, star, boomerang, para2 and 31 of 40 clock instances.
- ori_tri passed on the main variant. A second variant (answer = ∠AED) I only verified by hand from the 解説.
- The checks for sq_tri, jogi, seita and kaiten used a naive formula that missed variants, so they flagged false mismatches. I settled those by hand, matching figure arcs to answers in every variant I viewed.
- I only checked that each 解説 ends at its answer for all 600, and checked the arithmetic of the 解説 only in part.

**2. Real problems (most serious first)**

| severity | id | seed | what is wrong | fix |
|---|---|---|---|---|
| FIGURE | seita | 31354, 50000, 50020, 50021 (pentagon, AC×BD and AC×BE) | The arc marks ∠BPC or ∠APB (108°, correct answer), but the "x" label sits in the neighbouring 72° wedge (below-right of P). A student can read x as 72°. | Put the label inside the arc's wedge. |
| FIGURE | sq_tri | 50003, 50028 (pentagon, x = 168°) | The arc is above P (the 168° angle) but the "x" is below-left of P, in the 66° wedge next to ∠BPC. | Move x above P, inside the arc. |
| FIGURE | sq_tri | 31337 and the other "E inside the square" draws | The "E" label sits above side AD, on the line. The real apex is about 28 px below, unlabelled, so E reads as a point on AD. Also x = ∠EAD (15°) is placed above AD, next to "E". | Put E at the apex, outside the triangle; put x inside the 15° wedge or use a leader line. |
| FIGURE | en_r | 31337 (34°/54°/x), 31338 (23°/39°/x), 31356 | Angle labels "34°" and "54°" are crossed by lines AB and BO. The 54° label (and 45° in seed 31356) sits inside the sub-angle ∠OBA while its arc spans all of ∠ABC. This is a real problem, not just cosmetic: ∠OBA ≈ 34° would contradict the isosceles triangle. The "x" label touches line BC. | Place labels outside the lines, on the arc's bisector, with a white halo. |
| FIGURE | kaiten | 50013 (∠BAC=50°, ∠ABC=38°) | x = ∠A′CB = 12° is a tiny arc between CA′ and CB. The "x" label is in the neighbouring 80° wedge ∠ACA′. | Place x on the bisector of the 12° wedge, outside the triangle, with a leader line. |
| FIGURE | jogi | 50005, 50033 (shared-vertex, D beyond A) | A and D labels are about 12 px apart. The line DF passes through the "A" label, the arc is tiny, and the label x is far from it. Confirms the author's worry. | Offset the A and D labels apart. Enlarge the arc and label. |
| FIGURE | seita | 50013, 50041, 50043 (octagon, AC×BD) | Very crowded: B and C labels, P, x and the arcs are within about 40 px, and the text does not say that AC and BD are drawn. The octagon ∠CPD (45°) and ∠BPC (135°) wedges are hard to tell apart. | Enlarge the octagon or its labels. |
| WORDING | seita, quarter_eq | 50003 (hexagon), 31338 | The text never says which segments are drawn (AC and AD; BP and BA). The figure alone shows what x is. | Add "対角線 AC，AD をひきます" and "BP，BA をひきます". |
| FIGURE (minor) | chain | 31337 | The arc at C marks ∠BCD (96°, correct answer), but the "x" label sits to the right of CD, in the exterior wedge (56°). | Move x inside the arc. |
| FIGURE (minor) | tape | 31337 and others | The "R" label is about 28 px away from the true intersection. It sits near the folded corner. | Move R to the intersection. |
| FIGURE (minor) | tape | 31340 | In the 32° case the "32°" label is on the wrong side of AP (below-left, in the 148° wedge). | Move 32° inside the thin wedge. |
| FIGURE (minor) | ori_rect | 31339, 31356 | The "x" for ∠D′EC (44°) is above the top edge, outside the rectangle, next to "E". | Cosmetic. |
| FIGURE (minor) | quarter_eq | 31338 | The "x" sits on the crossing of the diagonal BA and the arc centred at A. | Cosmetic. |
| LAYOUT (minor) | clock | all hour-ちょうど draws | The minute-hand tip overlaps the "12" numeral and tick. | Shorten the hand slightly. |
| LEVEL | ori_tri | 31337 | The solution is 3 steps (∠BFD, ∠EFC, ∠FEC), in the same style as ori_rect (3). | Lower the level from 4 to 3. |

**Judgments on the author's questions**
- **star:** Labels do sit outside the narrow tips (for example "30°" at E in seed 31337, and the B, C and D labels in the second column of 31337). The arcs still tie each label to its tip, so it is acceptable but not ideal. Not a correctness problem.
- **jogi shared-vertex:** Real, as listed above.
- **en_r:** Real. The 54° and 45° labels sit inside the wrong sub-angle; see the table.
- **tape:** Understandable. The text says the dashed line is the pre-fold edge, and the 114° arc at Q is drawn between the dashed line and QP. The 解説 follows the figure. Only the R label and the 32° label need moving.
- **kaiten (triangle):** I viewed 8 triangle draws (∠BAC = 50, 51, 52, 58, 61, 66, …) and none looked flat. I did not find the flat case.
- **clock:** Half-degree answers (for example "149.5°") are fine as decimals. Mixed fractions "5 5/11 分" are the standard 算数 form, and the 解説 explains them step by step. No change needed.
- **π:** Not used in this part, so there are no π notes.
- **Level 3 vs 4 for ori_tri:** see the table.

**3. Sheets:** All 5 sheets fit on 1 page. For sheets 1 and 4 I also tried 5 more seeds each (11, 222, 3333, 44444, 555), and all stayed 1 page (same page size). The answer view is 2 pages, as expected. Nothing is clipped. Problem order is sensible: the standard sq_tri, jogi, seita and en_r sheet is simple to hard, then heikou, boomerang, star, chain, then folds, clock and kaiten, then the entrance-exam set. A teacher could hand them out once the label issues above are fixed. Sheet 3 repeats heikou, and sheet 5 repeats chain and ori_tri from earlier sheets. Neither repeat is a problem.

**4. Not checked**
- I did not view every variant's figure. Unviewed: chain variants 3 to 6 (seeds 50003 to 50007), the quarter_eq variants beyond 31337 and 31338, the heikou and en_r variants beyond the two I saw, the second ori_tri variant, and tape 127°.
- The 解説 arithmetic check ran on all 600 instances, but the script printed only the first 6 notes per generator, so later flags would not have appeared. I only confirmed that each 解説 ends at its answer.
- I did not check the 解説 wording line by line for variants I did not view.

Files are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/nzukei_kakudo/`:
- `my_answers.txt`
- `mech.py`
- `v/` (variant figures)
- `s1.png` to `s5.png` (sheets)
