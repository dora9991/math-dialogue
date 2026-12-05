## Report: nzukei_idou (Track N, 図形の移動)

### 1. Summary
15 generators seen. About 50 instances were solved by hand: 3 or 4 per generator, including the extra seeds for dog, two_pt, circ_lji, roll_jogi and rot_semi.

About 520 instances were checked mechanically with `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/nzukei_idou/mech.py`. That is 40 seeds (seed 70001 onwards) for each of 13 generators, with the answer compared against an independent solver. circ_lji and rot90's second pattern were not mechanically covered, as explained at the end.

| Check | Result |
|---|---|
| Rolling generators (rect_roll, tri_roll, roll_jogi) | Solved by simulation or by arc sums; roll_jogi accepts any of the 3 start orientations, so it is a weaker check |
| Other covered generators (rot90, circ_out, ten_tri, roll_area, circ_in, dog, sector_roll, rot_seg, two_pt, slide, rot_semi) | Solved by the formulas I derived |
| Mismatches that survived my own script fixes | 0 |

**Number of WRONG answers: 0.** Every hand-solved answer matched. For circ_lji I also confirmed the area (221.94 / 269.94) and the 47.7 centre-path length by my own derivation.

### 2. Problems

| Severity | id | seed | What is wrong | Fix |
|---|---|---|---|---|
| LAYOUT | hoshu_nzukei_idou_5 | answer view (`--view x`) | The answer view runs to 2 pages ("1/2", "2/2"), with problems ③④ on page 2. The author says all sheets are 1 page in both views. | Shorten the explanations or treat the answer view as allowed to run over. The question view is fine. |
| FIGURE | nzukei_idou_rot90 (rectangle and rectangle ccw variants; sheet 1 ③, sheet 3 ④) | 31337 | The label "C" sits inside ア, about 40 px from the real C corner, and right next to the point A′. The label "A′" sits above the corner C. A student reads C and A′ as swapped. A′ lies on segment CB′ and is the point where the arc ends. | Put A′ at its own point, to the right of the shared edge. Move C to the outside corner, or drop the C label in the イ-position. |
| FIGURE | nzukei_idou_roll_jogi (30-60-90) | 31337 | The label "C" is placed up-left of C, which is directly under the dashed A′ of the next position. It reads as a label of the dashed vertex. | Place C to the right or left of its vertex, away from the dashed lines. |
| FIGURE | nzukei_idou_ten_tri | all variants with t on BC or CD (e.g. 31338, 10 秒後) | The figure always draws P on AB. For "10 秒後" the true P is on BC. It shows a shaded triangle that is not the one the student must find. It does not contradict the text, but it misleads in the "10 秒後" form. | Draw P at the true position for the "at time t" form. For the "two times" form, draw nothing or only the AB position. Or remove the shaded triangle. |
| FIGURE | nzukei_idou_dog (P-on-side variant) | 31337 | The label "P" is inside the hatched shed. The red arc crosses the "6 m" label in the answer view. | Move "P" outside, below AB, and nudge the label "6 m". |
| WORDING | nzukei_idou_rot_seg (AB-swept form, clockwise) | 31339 | The 解説 says 「色のついた部分 ＝ おうぎ形 CAA′ ＋ 三角形 A′B′C − 三角形 ABC − おうぎ形 CBB′」. In the clockwise figure, ABC lies outside the sector and A′B′C inside it, so the signs are reversed. The numbers are correct because the two triangles are congruent. In the ccw case (31338) the signs are right. | Choose the signs by the direction of rotation, or say "合同な 2 つの三角形は打ち消し合うので" without signing them. |
| AMBIGUOUS (minor) | nzukei_idou_two_pt (PQ ∥ AB) | 31337, 31339, 31340 | All 4 seen give exactly 2 秒後 (BC ÷ sum of speeds, always 2). 「はじめて平行になる」 suggests several times, but there is only one. | Drop 「はじめて」, and vary the answer (e.g. BC = 3 × sum of speeds). |
| LEVEL / variety | nzukei_idou_circ_lji | 31337 vs 31339 | The area form always uses r = 2. Different L-shapes with the same perimeter (44) give the same answer 221.94. | Allow r = 1, 3. Do not pick L-shapes with the same perimeter. |
| LEVEL / variety | nzukei_idou_roll_jogi, roll_area, tri_roll | 40 seeds | 13, 14 and 22 distinct question texts per 40 draws (the author counted 14–16 per 30). Counts: rect_roll 32, rot90 27, rot_seg 27, circ_out 38, circ_in 39. | Acceptable for a 補習 pool of 4 per sheet. Widen the sizes for roll_jogi and roll_area if desired. |
| LEVEL (minor) | nzukei_idou_roll_jogi (right isosceles) | 70002 | The 3-turn sequence is explained as C → A → B, which matches the drawn start (B left, C right, A on top). A solver drawing the start differently gets the order C → B → A, but the sum is equal. | None needed. The text does not say which side lies on ℓ at start, so the figure decides. This is fine. |
| WORDING (minor) | nzukei_idou_roll_area (triangle) | 31337 | The π note 「6π + 3.9 cm²」 mixes a rounded figure with an exact one. The exact value is 9√3/4 = 3.897, so 22.737 against 22.74. | Acceptable, since the question states 3.90 cm². Mark the note as 「（正三角形の面積を 3.9 cm² として）」. |
| Duplicate seeds | nzukei_idou_dog | 31338 = 31339 | Identical problems (A, 7×4, rope 5). With only 200 variants this is a coincidence of the seed, not a bug. | None. |

### 3. The sheets
Sheets 1 (question view) and 3 (question view) are each 1 page, with nothing clipped and no overlap. Sheet 5 answer view is the exception noted above. About 15% of the lower page is blank on sheets 1 and 3, and the answer boxes are about 6 mm shorter than they could be. A teacher would hand sheets 1 and 3 out as they are, apart from the label issue in rot90. I looked at sheets 1, 3 and 5 only (sheets 2 and 4 were not looked at, nor the other answer views). The order is easy to hard in sheet 1, and the sheets are labelled 標準 / 応用 / 入試 consistently. The sheet 5 answer view repeats the sheet 1 ① answer (20.41), consistent with the dump.

Other checks on the question and answer text:
- 円周率 3.14 is used throughout, and every length and area answer ends with the 「（円周率を π とすると …）」 note.
- No equations in x, no √ and no 相似 jargon appeared in the dumped 解説. The square sweep uses 「対角線 × 対角線 ÷ 2」, which is the 算数 way.
- Units are given in every answer. No problem refers to another problem by number.
- The questions are well-posed on rolling direction (clockwise to the right), the number of turns, which point is tracked, and rope length against shed sides. dog never wraps further than the formula assumes: remaining rope < wall length for all 40 seeds.

### 4. What I could not check and why
- **circ_lji:** there is no mechanical check, because the L-shape dimensions (arm widths) appear only in the figure, which the dump truncates. I checked 4 instances by hand and the formula analytically (P × 4 + 20π − 16 − (4 − π)). I did not verify the 30 other seeds. Whether a notch narrower than the circle diameter can occur is unknown: notches of exactly 4 cm were seen in 31338 and 31340, and both are fine.
- **roll_jogi:** the start orientation cannot be read from the text. My check accepts any of the 3 cyclic orders, so it is weaker than for rect_roll and tri_roll. The figure was compared with the 解説 for seeds 31337, 31339 and 70002 only.
- **Figures:** I looked at the answer view only for rot90 and dog (plus sheet 5). I did not view the answer view of rect_roll, which the author listed as having overlaps. I viewed the question view of rect_roll, tri_roll, slide, two_pt (31338), rot_seg (3 seeds), roll_jogi, circ_lji and rot_semi (31338). Only about 12 of the 15 generators' figures were examined; circ_out, circ_in, ten_tri, roll_area, sector_roll and dog (other variants) were not.
- **rot90's second pattern** (successive turns, 31339) was solved by hand, and the mechanical solver covers it only through its text pattern.

### 5. Judgement on the author's points
- **Overlaps in answer views only (rot90, rect_roll, dog):** keep as minor. I add that rot90's C/A′ label confusion is also present in the question view, so it is worse than the author says.
- **Dog, P label inside the shed:** change. Move P outside the hatch, because it is confusing for the student.
- **Sheet 2 whitespace / small work space on sheets 3 and 5:** keep. I saw about 15% white on sheets 1 and 3 and no cramped boxes. But sheet 5's answer view runs to 2 pages, which the author reported as 1.
- **Shared edge in rot90 (A on segment CB′):** change. It is the cause of the label confusion. Move the label A′ to the side, or accept the shared edge.
- **ten_tri figure always shows P on AB:** change. Redraw P at the actual position for the "at time t" form, or omit the shaded triangle. The figure never contradicts the 解説, but a student may measure the wrong triangle.
- **Repetition (roll_area, roll_jogi, tri_roll; circ_lji r = 2):** keep as an acceptable minor. Add r = 1 and 3 for circ_lji and avoid equal-perimeter shapes.
- **Rounded triangle area in roll_area:** keep. Stating the area 3.90 cm² in the question is fair for 中学入試. Add the 「3.9 cm² として」 remark to the π note.
- **Levels:** keep. 2 for the rolls, circ_out and ten_tri; 3 for sector_roll and two_pt; 4 for roll_jogi, circ_lji and rot_semi. The only question is circ_lji (level 4), which is a real 難関 problem because of the concave corner. rot_semi at 4 is fine because the cancel-out trick is hard to see.
- **Unused helper `withFig`:** keep as is. Harmless, remove when convenient.
- **Shell-rule slip:** not a defect in the worksheets.
