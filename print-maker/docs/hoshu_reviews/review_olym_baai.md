**Report: olym_baai (場合の数, Track O)**

**1. Summary.** I saw 16 generators and solved 48 instances by hand (3 seeds each, including every figure). I checked about 400 more by script (30 seeds per generator, 19–30 of them parsed for dice_sqrt, derange, nonadj, pigeon and 27 for stairs/rect variants). **Number of WRONG answers: 0.** The mechanical check agreed on every instance it parsed, and I re-checked the rarer variants (broken stair, P and Q, ×-point with P, quadratic, "exactly 2 fixed", A/B not adjacent, non-consecutive numbers, 3-colour pigeon) with extra scripts. I read the 解説 for roughly 30 distinct instances and found no false line.

**2. Problems found.** Nothing serious.

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| LAYOUT | hoshu_olym_baai_1 and _2, `--view x` | random draw | The answer view printed "1 / 2" (two pages) for both sheets. The author's note says 1 page with and without answers. Page 2 holds only problems 3–4 with 解説. | Decide whether the answer view may run to 2 pages (normal for 解説). If not, tighten the layout. The question view is 1 page. |
| WORDING | olym_baai_stairs (broken-step variant) | e.g. sheet 1 ② | The line "1 段，2 段，3 段，… のぼるのぼり方は順に 1，2，3（通り）" repeats "のぼる". It lists only up to the larger of k−1 and n−k−1, which is fine. | Write "1 段，2 段，3 段，… のぼるときののぼり方は順に …". |
| LEVEL | olym_baai_nonadj ("A，B をふくむ 5 人…"), olym_baai_derange ("4 人でちょうど 1 人"), olym_baai_nonadj (7 seats, 2 people) | 900, 5004, 31337 | These are labelled 入試 (level 4) but are easy and routine, close to level 2–3. | Acceptable. If levels matter, keep only the harder variants in level 4. |
| WORDING | olym_baai_derange (d4) | 31338 | The 解説 lists the 3 cases "（a，d，c），（c，d，a），（d，a，c）" with only the hint "C は c 以外，D は d 以外". It does not show why there are no others. | Add one line showing the case split on B (a, c or d). |
| FIGURE | olym_baai_path_avoid | 31337–31339 | The × mark is a thin text glyph, and in the figure for a blocked street the × sits on top of the grid line. It is legible but light on a print. | Draw it bolder or larger. |

I checked every figure against the text. The grid paths and the ×, P and Q positions agree with the text. Four map layouts (the 4th is the L-shaped region with a small box) give adjacency graphs that match the 解説. The polygon and circle point counts are right, and the rect grid sizes are right.

**3. Sheets.** The question views are 1 page, nothing is clipped or overlapping, and the problem order is sensible. The writing space is generous, and the unused space is largest on sheets 3 and 4. Sheet 1's problems ① and ③ have figures at the right, and ② and ④ have enough room. I looked at the answer views of sheets 1 and 2 only, and both ran to two pages (see the table).

**4. Not checked.**
- I did not check the answer views of sheets 3 and 4.
- I checked the 解説 of the rarest variants only by sampling.
- I could not view print output, only the screen render.
- After solving, I read the generator source only to see which variants exist. It brute-forces its own answers, which agrees with my results.

**5. Author's doubts**
- Grade spread skewed to 中1から: **keep**. The kw values match the content (円周角 and √ are 中3, 場合の数 sums are 中2).
- sp 30–34 mm, below the 36–48 guideline: **keep**. The answer boxes and the space beside the figures give enough room.
- Fill of 95–97%, risk of a rare 2-page spill: **keep**, but see the LAYOUT row. I saw two-page answer views, so check that this is intended.
- The × glyph is light: **change**. Make it bolder or larger.
- The rect figure for a 6×5 grid is small: **keep**. Cells about 20 px are still legible.
- The map 解説 names only the regions already coloured, which a student could read as "A touches only B and D": **change** (low priority). Add "（ほかとはとなり合わない）" or name the non-adjacent regions, for example "E：B，D ととなり合う（A，C とはとなり合わない）".
