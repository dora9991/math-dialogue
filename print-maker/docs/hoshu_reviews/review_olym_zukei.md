**Report: olym_zukei (Track O)**

**1. Summary.** I saw 16 generators. I solved 48 instances by hand or Python (3 seeds each, seeds 31337–31339) and checked 480 more mechanically (30 seeds each, seeds 40000–40029, every question variant parsed). **Wrong answers: 0.** The 解説 lines I read for the hand-solved instances were correct in sequence and reached `a`. For `pick` the mechanical check also covered the Pick's-theorem numbers (i and b) quoted in the 解説.

**2. Problems.** All are minor; I found nothing WRONG or AMBIGUOUS.

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WORDING | olym_zukei_common_tan | 31337, 31339 | 「円 O′ が 1 点で接しています。直線 PQ は 2 つの円に点 P，Q で接しています」 does not say the circles touch from outside. Internal tangency also fits the words, though PQ would then not exist. Only the figure settles it. | Add 「たがいに外側から」 (or 「外接」). |
| WORDING | olym_zukei_bisector | 31337, 31339 | The 解説 goes through decimals: `BD = 14×12/25 = 6.72`, then 「12:6.72 に 25 をかけて 300:168」, and 4.05 and 180:81 in the other seed. This is clumsy and invites rounding slips. | Write AI:ID = BA:BD = AB : (BC×AB/(AB+AC)) = (AB+AC):BC = 25:14 directly. |
| LEVEL | olym_zukei_parallel | 31338 and the BE∩AC / EF / APE variants | The `AE:ED` variant is a single similar-triangle step (△PAE∽△PCB). It is far easier than the BF variant, yet both are tagged level 4 (入試). | Fine to keep; just note the spread. Not for the sheet, because the sheet draws the BF version only if the seed picks it. |
| FIGURE (cosmetic) | olym_zukei_dodeca (answer view, radius variant) | – | In `--view x` the labels "B", "H" and "3 cm" crowd the centre and top of the figure, over the red radii. | Move the "3 cm" label off the radius, or drop the H label. |
| FIGURE (cosmetic) | olym_zukei_center (circumcenter variant, sheet 5 ①) | 63° seed | The "O" label sits very close to line AB. The point O is correctly placed (OA≈OB≈OC to scale). | Shift the label downward and to the right. |
| LAYOUT | all sheets, `--view x` | – | The answer view is always 2 pages (3 problems and the 解説 leave the second page half empty). The question view is 1 page. | Acceptable, no action. |

**3. Sheets.** I checked all 5 in the question view and sheets 1, 3 and 4 with `--view x`.
- Each is one page, with nothing clipped or overlapping, and each ends with about a sixth of a page empty.
- The writing space is wide.
- The order goes easy to hard.
- Figures are true to scale. I checked the trapezoid 4:9 (sheet 2), the 7×10 fold, the circles of radius 10 and 5, the 8×16 lattice triangle, the cube midpoints, and the three `pick` grids (areas 16, 14.5 and 11.5).
- Labels sit at their points, off the lines, apart from the cosmetic cases above.
- A teacher could hand them out as is.
- The 「問題が 3 個だけ」 warnings are expected.

**4. Not checked.**
- I read the 解説 only for the 3 seeds per generator, plus the variants that happened to appear. I verified the answers of all variants mechanically but did not read every variant's 解説: the hexagon and EMNG cube cuts, the tangential quadrilateral, the circumcenter and I_rev versions, the BK and EF variants, and the ADDC2 / BDBC / chain3 isosceles variants.
- I did not individually view the figure for every variant. I viewed all 5 sheets and the `pick` figures, and a few generator figures only through the sheets.
- I looked at `--view x` for sheets 1, 3 and 4 only; sheets 2 and 5 only in the question view.
- I did not read the generator source.

**5. Author's doubts**
- **3 problems per sheet / four 「3 個だけ」 warnings:** keep. A page of 3 reads comfortably.
- **center, pick, heron, lattice_in unused:** keep. The report is out of date, though: the presets now hold 5 sheets, and center, heron and lattice_in are on sheet 5. Only `pick` is off every sheet (a replacement item), which is fine.
- **iso20 has only 3 versions, cube_cut about 20 questions per 30 seeds:** keep. iso20 is a classic with one configuration. Several variants help only a little.
- **Labels outside thin angles with a pointer (iso20 20°, ABD x, 26° at C):** keep. Sheet 1 ③ shows the 20° and x labels clearly attached.
- **iso20 answer view, x label near the dashed AE line:** keep. In `--view x` of sheet 1 ③ it is readable and does not collide with E.
- **Answer format (`$1.5$ cm` vs `16.25 cm`):** keep. Both render the same in the answer box, and a few (`4.5 cm`, `9.75 cm`) are just un-wrapped numbers.
- **Label spacing in figure units:** keep. This is a maintenance note, not a defect.
