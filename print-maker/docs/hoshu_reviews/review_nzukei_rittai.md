**Review of nzukei_rittai (Track N, 立体): no wrong answers found, but three real problems**

I did not read the generator source.

**1. Counts**
- Generators seen: 16 of 16, plus all 5 sheet presets. Sheets 4 and 5 were shot in question view only; sheets 1–3 were not shot at all, and no sheet was shot with `--view x`.
- Solved by hand or by script: about 45 instances, mostly 3 seeds per generator.
- Checked mechanically: no 30-seed sweeps (not enough budget).
  - views: 3 instances, by brute force over all 3×3 stackings.
  - tenkai_ten: 3 instances, by folding the net in a script.
  - setsudan: 3 instances, by plane–cube intersection.
  - setsudan_dai: 3 instances, by numeric integration.
  - katamuke, himo, dan, omori, bou, kaiten, kaiten_hyomen, ensui, nuri, ana (rectangular hole): hand-solved, with the plane-cut and unfolding checks written out.
- tenkai_men: only the figure of seed 31337 was looked at; seeds 31338–31340 were not checked.
- WRONG answers: 0.
- Every 解説 I read agreed with `a` and was true for its instance.

**2. Problems, most serious first**

| severity | id | seed | what is wrong | fix |
|---|---|---|---|---|
| AMBIGUOUS | himo | 31339, 31340, 31338, sheet 5 ③ | The route is imposed ("辺 BF 上の点 P，辺 CG 上の点 Q を通って頂点 H まで") but the text also says 「いちばん短くなるように」. For A→H the true shortest string is straight across face ADHE (seed 31339: √(5²+10²) ≈ 11.2 cm). The answer BP=4, CQ=6 is the shortest only along the stated route (width 25, √725 ≈ 26.9). For A→G (seed 31338) the path over the top face and CDHG is shorter (√277 ≈ 16.6) than the intended √289 = 17. A strong student can rightly object. The answers are correct for the stated route. | State the faces: 「面 ABFE，BCGF，CDHG の順にとおって」 or 「側面だけを通って」. Choose A→H cases so the stated route really is shortest, or drop the "短い" claim. |
| FIGURE | setsudan (kind: the 5-vertex cut) | 31338 | The question gives no side length and the figure has none. The 解説 then says 「C から 2 cm」「F から 4.5 cm」 (this assumes a 6 cm cube). Seed 31339 likewise says 「3 cm と 6 cm」. | Add 「1 辺が 6 cm の」 to the text, or write the 解説 in ratios (「辺の半分」「3：…」). |
| WORDING | katamuke | all seeds | 「辺 B を床につけたまま」: B is a point. | 「頂点 B を床につけたまま」 |
| FIGURE | kaiten_hyomen (staircase) | 31338 | The labels "4 cm" and "7 cm" overlap, and the "7 cm" label sits on the dotted arc. | Move the 7 cm label along its own step. |
| FIGURE | tenkai_ten | 31337 | In the dense net the labels "D" and "K" sit inside the cell edges. "K" is partly cut by the bold line, with a stray tick. J, G, I are crowded. Readable but not clean. | Put those labels outside the net or on the diagonal outside the corner. |
| FIGURE | setsudan (corner tetrahedron kind) | 31337 | The label F sits inside the shaded triangle, and the edges F–P, F–Q, F–R are not drawn, so the cut-off corner cannot be seen. It is legible but odd. | Draw FP, FQ, FR dashed, or label F outside with a leader line. |
| WORDING | bou | 31337 | The rod height is not stated. The answer 25 assumes the rod sticks out above the water. The figure shows it, so this is minor. | Add 「水面から出ている」. |
| LEVEL (minor) | tsumiki, ana (cubes) | 31337, 31339 | I could not decode the hidden stack heights and holes from the isometric figure. The count is given, which pins them down, and the layer totals in the 解説 are plausible. Student-side legibility of the ana black squares (front, top, right) is fine. | None. |

Checked and fine:
- Numeric answers: nuri 36/24, 150/125, 8/27. omori 250, 12, 17.5. kaiten 169.56, 803.84, 94.2. kaiten_hyomen 527.52, 803.84, 1017.36. ensui 150.72, 108°, 329.7. bou 25, 1.6, 2. katamuke 15, 4, 10, 16. ana (rectangular hole) 470 / 538. dan (hand-checked 3: 11.2, 6, 8 against 解説). views 17/13, 17/14, 16/13 (brute-forced). setsudan_dai 295, 357, 136 (numerically). tenkai_ten E, B and D, I (by folding). setsudan 10, pentagon, isosceles triangle, pentagon (by plane–cube intersection).
- π notes: present and correct on every kaiten, kaiten_hyomen and ensui item. 3.14 is in the heading. 解説 is in 算数 style, with no x, no √ and no 相似.
- Water problems: well posed. omori and bou state the weight and rod heights or show them in the figure, and 解説 checks that the weight is fully submerged or not.
- Levels: tsumiki, nuri, omori, kaiten at level 2 are right. katamuke, bou, ana, tenkai_ten, setsudan at 3 are right. views, setsudan_dai, himo, dan at 4 are right. Variety across seeds is good.
- ana: the hole size shown only in the text is acceptable. The figure hole proportions (6×6 in 13×10) match the text.

**3. Sheets**
- Sheets 4 and 5 are one page ("1/1"), nothing clipped or overlapping, and a teacher could hand them out as they are.
- Sheet 4 leaves about 3 cm free at the bottom (seed shown) and sheet 5 about 2.5 cm.
- Both have adequate writing space, though a bare answer box and no working space under 展開図 is thin.
- Sheet 5 ③ (himo, A→H with AB=8, BC=4, AE=6) has the route problem above: the straight path across ADHE (7.2 cm) is shorter than the 20-wide route.
- Sheet 5 ② (setsudan_dai): the label D and Q sit close to the shaded quadrilateral, still readable.
- Sheet 4 ③ figure: hole dims are not drawn, as intended. The text states them.
- Sheets 1–3 and every sheet's answer view were not shot. Their layout is unreviewed.

**4. Judgement on the author's points**
- Sheet 4 near a second page: keep, but I saw it at 1/1 with room to spare. Do not shrink the figures further, since the nets are already small.
- Crowded labels in cube nets: change. The "outside the net" claim is false for tenkai_ten seed 31337, where D and K sit inside cell edges.
- Labels touching dashed lines in ana and setsudan: keep. The white halo keeps them legible in what I saw.
- Hole size only in the text: keep. It is acceptable, and the figure agrees with the text.
- Label F inside the shaded triangle: change. Draw the three corner edges dashed, or label F outside, because the missing edges leave the cut-off corner invisible.
- Katamuke top edge DC not drawn: keep. It is correct for a lidless container. The real katamuke flaw is 「辺 B」 in the text (should be 点 B).

**5. Not checked**
- Sheets 1–3 images and all answer views of the sheets.
- Only 3 seeds per generator, so the 200-seed range, including rare shapes in setsudan (the 7 kinds) and more than 3 seeds of tenkai_ten, himo and dan, is untested.
- tenkai_men seeds 31338–31340.
- tsumiki and ana(cube) answers against the exact figure heights, because the figure data was truncated in the dump and the isometric figures could not be decoded exactly.
- dan seeds 31339–31340 and the sheet-5 dan instance (11 cm of water, container 12/8/7/10/11) were not recomputed against their figures.

Scratch files: `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/nzukei_rittai/` (`cut.py`, `v.py`, `fold.py`, and the PNG shots).
