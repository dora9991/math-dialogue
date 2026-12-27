Re-solved nzukei_hi (辺の比と面積の比): no wrong answers in any of the 15 generators, and the problems I found are all figure, layout or wording issues.

## Report

**1. Summary.** I saw 15 generators and solved 45 instances by hand (3 per generator, seeds 31337 to 31339). All 45 matched `a`. I checked 40 further seeds per generator mechanically (600 instances, seed 777), with a Python parser that recomputes each answer from the question text. 0 mismatches. My first parsers had bugs of my own, which I fixed; every variant was then re-checked. I read the 解説 of all 45 hand-solved instances line by line, and every line is true for its instance. **WRONG answers: 0.**

**2. Problems found**

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| LAYOUT | hoshu_nzukei_hi_2 | varies | Coordinator's warning 「最後のページが 20% しか埋まらない」: **I could not reproduce it.** `check.cjs` now ends with 「まちがいなし」 and no warning, and sheet 2 shows 87〜96%. The question view was one page at the default seed, 31339 and 12. Sheet 2 is the fullest sheet (max 96%), so some other variant spills. The heaviest parts are `shadow` (wall variant, 5 lines of text), `rect_sim` (square case, tall triangle, figure about 107 px high), `bfly_len` (`BC` and `DB` forms, figure 12 wide) and `pyr`. | Cap the figure height of `rect_sim` and `shadow` (wall) a little more, or lower the 余白 mm of those items. Alternatively replace `pyr` as ④ in sheet 2 by a short generator, since `pyr` is already on sheet 1. |
| LAYOUT | hoshu_nzukei_hi_2 and _4 (answer view) | 31339 (sheet 2), default (sheet 4) | The answer view prints as 2 pages although `check.cjs` says 解答つき 1p. On sheet 2 page 1 holds only ① and ②, and about 45% of the page is blank because ③ (wall shadow, long 解説) jumps to page 2. Sheet 4 page 1 holds ①②, page 2 holds ③④. | Probably normal for answer views. If one page is wanted, shorten the 解説; otherwise ignore. |
| FIGURE | rect_sim (square case) | 31337 and the default-seed sheet 2 | The "D" label touches the dotted dimension arc of "AB" (10 cm, 6 cm). Visible on sheet 2 ②. | Move the AB arc further out to the left, or put D to the right of the point. |
| FIGURE | shadow (lamp, height asked) | seen on sheet 2 at seed 31339 | The 「電灯」 label touches the top of the dotted arc "4.5 m". The "人" label sits right on the person's foot. | Move 「電灯」 to the right of the lamp top. |
| FIGURE | ef (poles) | 31338 | The figure is small and wide (poles 3 m and 9 m, 15 m apart). The "3 m" label touches its arc, and A, E and the string are cramped. It is correct. | Optional: widen the figure. |
| WORDING | chain (zigzag, p:q:r) | 31338 | The last 解説 line is 「AE＝$5\times\frac{2}{5}$」. In this instance AD = 5 and AC = 5, so the reader cannot tell which 5 is used (it is AC). | Write 「AE＝AC×2/5＝…」 or 「AE＝$5\times\frac{2}{5}$ (AC＝5 cm)」. |
| WORDING | shadow (lamp) | 31337 | The ratio term 「かげの長さ：（電灯の根もとからかげの先まで）＝9：25」 is clumsy. | Write 「かげ：（かげ＋電灯から人まで）＝9：25」, then 「電灯から人までの 4 m は 25−9＝16」. |
| WORDING | share | 31337 | The 【考え方】 line carries the 「2 辺の積の比」 rule in parentheses. It is long but correct. | Optional: put the parenthetical on its own line. |
| VARIETY | renhi | all | In 40 seeds there are only 15 distinct (AE:ED, which question) combinations. Sheets 4 and 5 both use it, so a student can see the same ratio twice in one pair of sheets. | Widen the AE:ED range (denominators up to 9 or 10 with various AE) or add a third question form. |

The other items the brief flagged held up.
- **Labels, parallels, shading, proportions.** All figures I looked at had point labels at their points, length labels beside their segments, and the shaded region matching the asked region. Every text names the parallel lines (「DE と BC は平行」, 「AD と BC が平行」) and the auxiliary lines (「CP をのばした直線」), and the 解説 names the one it draws (補助線 BE). Nothing is assumed from the picture only.
- **Drawn to scale.** I measured pyr, bfly_len and shadow-wall, and they match the numbers (for example AD:AB = 0.40 for 6:15, and tree 4 m vs wall shadow 1 m = 4:1).
- **Style.** There are no x-equations, no 相似 and no √ in the text. Ratios are reduced. 連比 is explained, with 「2 と 8 の最小公倍数の 8 とすると」. Decimals (5.4, 3.75, 7.5, 2.25) all come from decimal data and are fine. Ratio answers print as plain 「11：5：6」.
- **Wall-shadow well-posedness.** The problem is well posed: 「同じ時刻に，長さ 1 m の棒…」 fixes the sun angle.
- **Levels.** Levels 2, 3 and 4 look right. Level 4 (inner, ceva, renhi, ef) is demanding but correct.

**3. Sheets.** All five sheets are one page in the question view. At the default seed, sheet 2 shows no clipping or overlap beyond the label touches above. Sheet 4's answer view reads well: figures sit beside the 解説, nothing is clipped, and the figures are small but legible. A teacher could hand out sheets 1, 3 and 5 as they are, and sheet 2 once the spill is checked. The order is sensible: sheet 1 uses base ratios, sheet 2 形が同じ三角形, sheet 3 combinations, sheet 4 難関 items, sheet 5 a mix. Writing space is about 30 mm for ordinary items and 34 to 36 mm for level 4, which is enough.

**4. Not checked.**
- I looked at about 11 figures: sheet 2 at three seeds, sheet 4 in the answer view, and ef, rect_sim, shadow-wall and renhi at one seed each. I did not look at figures of base_rev, para_bfly, trap4, trap_rev, inner or share, or ceva's 「P near side AC」 case. The author's list of cramped label cases (rect_sim with AD just 1 cm longer than BE, pyr at 4:1) is unverified.
- The equal-area form of chain (「すべて等しくなっています」, answer AD 6, AE 4) I checked only by answer, not by reading its 解説.
- The two shown pages of sheet 2's answer view are one seed only.
- I could not find the sheet 2 spill, as described in the first table row.

## Judgement on the author's points

- **Figures only acceptable.**
  - rect_sim, perpendicular case: keep. The E, F and right-angle mark were clear at seed 31339.
  - rect_sim, square case: change. The D label really touches the AB arc (see table).
  - renhi: keep. P sits right of CE and stays readable.
  - ceva: keep. Not seen at the critical seed, so unverified.
  - pyr (4:1): keep. It is to scale and the thin strip is honest.
- **Small streetlight figures.** Keep, but move 「電灯」 and 「人」 away from the arc and the person.
- **renhi variety.** Change, as in the table. The 15 combinations in 40 seeds confirm the author's worry.
- **Levels.**
  - `trap_rev` stays at 3: spotting 4:9 as 2×2 : 3×3 is a standard 応用 step.
  - `ef` stays at 4: it needs two rounds of ちょうちょ and ピラミッド, and the distractor 15 m adds a trap. The trapezoid form alone is closer to 3, so it is fine at the lower end of 4.
- **Answer formats.** Keep. Decimal answers come from decimal data, and plain-text ratios are fine.
- **Wording.**
  - Lamp 「（電灯の根もとからかげの先まで）」: change, reword as in the table.
  - share's long 【考え方】 line: keep, with an optional split.
  - rect_sim's 錯角: keep. It is normal in 中学入試 算数, and the 解説 states the angle equality.
