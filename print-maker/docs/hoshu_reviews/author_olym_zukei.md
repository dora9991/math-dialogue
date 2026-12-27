All 16 generators and 4 sheets are done, and `check.cjs --seeds 60` passes with 0 errors. The 4 warnings are there because each sheet has 3 problems instead of 4. I re-solved 480 printed instances independently and found no wrong answers.

I created only two files:
- `/home/user/math-dialogue/print-maker/src/tpl_x/x_olym_zukei.js`
- `/home/user/math-dialogue/print-maker/src/presets/hoshu_olym_zukei.js`

**Generators** (unit `olym`, sub `zukei`; all kind 小問, 10 points each)

| id | level | start grade | description | fixed |
|---|---|---|---|---|
| olym_zukei_iso_chain | 2 | 中2 | Chain of isosceles triangles: find an angle from base and exterior angles | no |
| olym_zukei_center | 2 | 中2 | Angle at the incenter, circumcenter or excenter | no |
| olym_zukei_iso20 | 4 | 中2 | The 20-80-80 isosceles triangle; find x using an added equilateral triangle | yes (3 variants) |
| olym_zukei_heron | 3 | 中3 | 13-14-15-type triangle: height, area and inradius by Pythagoras | no |
| olym_zukei_fold | 3 | 中3 | Folding a rectangle: find a length by Pythagoras and congruence | no |
| olym_zukei_bisector | 3 | 中1 | Angle bisector theorem: segment ratio and area ratio | no |
| olym_zukei_ceva | 3 | 中1 | Three lines through one point in a triangle: area and segment ratios | no |
| olym_zukei_tangent_len | 2 | 中2 | Equal tangent lengths (incircle, tangential quadrilateral) | no |
| olym_zukei_dodeca | 2 | 中1 | Area of a regular 12-gon from its radius, using 30° triangles | no |
| olym_zukei_pick | 2 | 中1 | Area of a polygon on a square grid | no |
| olym_zukei_quad_area | 2 | 中2 | Triangle areas inside a parallelogram or trapezoid, using parallel lines | no |
| olym_zukei_reflect | 3 | 中3 | Shortest path by reflecting a point, with special right triangles | no |
| olym_zukei_common_tan | 3 | 中3 | Length of the common tangent of two circles | no |
| olym_zukei_parallel | 4 | 中3 | Segment ratio in a parallelogram via an added parallel line and similar triangles | no |
| olym_zukei_lattice_in | 4 | 中1 | Counting lattice points, using gcd and symmetry | no |
| olym_zukei_cube_cut | 4 | 中3 | Cube cross-section area (triangle, hexagon, rhombus, trapezoid) or distance to the cut plane | no |

Levels split 6 / 6 / 4 across 2 / 3 / 4, and every generator checks its own answer inside `gen`.

**Sheets** (all have `subtitle '数学オリンピックに挑戦・図形'`)

| id | name | pages | fill % (60 seeds) |
|---|---|---|---|
| hoshu_olym_zukei_1 | 図形 ①　二等辺三角形と角の二等分線 (iso_chain, bisector, iso20) | 1 | 89–93 |
| hoshu_olym_zukei_2 | 図形 ②　面積の比と線分の比 (quad_area, ceva, parallel) | 1 | 91 |
| hoshu_olym_zukei_3 | 図形 ③　接線と三平方の定理 (tangent_len, fold, common_tan) | 1 | 86–95 |
| hoshu_olym_zukei_4 | 図形 ④　分ける・折り返す・切る (dodeca, reflect, cube_cut) | 1 | 89–93 |

**Last lines of `node tools/check.cjs --unit olym_zukei --seeds 60`**
```
■ 注意（WARN）4 件
   ⚠ hoshu_olym_zukei_1：問題が 3 個だけ   (same for _2, _3, _4)
結果：✓ まちがいなし（注意 4 件）
```

**Verification**
- **Re-solving:** 480 instances (all 16 generators × 30 seeds) were re-solved by a separate Python script (`/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/olym_zukei/solve.py`), which also checks that answers are fully reduced. 480/480 match.
- **Explanations:** I read the 解説 for every distinct question format of every generator.
- **Images:** I looked at every sheet in the question view and with `--view x`, and at each figure in several seeds.

**Problems found and fixed in review**
- **cube_cut:**
  - The explanation showed a decimal (171.5); it is now written as a fraction calculation.
  - Odd edge lengths gave decimal squares, so the edge length is now always even.
  - Two labels collided: the M label with a dimension, and the N label with a line.
- **parallel:** point P sometimes sat almost on E and the labels crowded. I rewrote it to use an added line EH, kept points apart, and renamed it to say 補助線 instead of 延長.
- **Labels on lines:** the B label in lattice_in, the 40° label in center, and the x label in iso20 each touched or crossed a line. All three were moved.
- **reflect:** mixed `A'` and `A′`; now always `A′`.

**Not sure**
- **3 problems per sheet:** the task allowed 3–4, but 4 per sheet came to 93–111% of a page even with smaller figures and writing space. I chose 3 with wide writing space, which leaves the 4 warnings.
- **Unused generators:** center, pick, heron and lattice_in are not on any sheet. The sheet file's header comment says they are kept for grade-level チャレンジ sheets.
- **Little variety:** iso20 is fixed with only 3 versions, and cube_cut gives 20 distinct questions per 30 seeds.
- **Narrow angles:** some labels sit outside a thin angle with a pointer line (the iso20 20° and ABD x labels, and the 26° label at C in one iso_chain version). They read clearly but are not inside the angle.
- **iso20 answer view:** in the BDC version the x label is close to the dashed AE line.
- **Answer format:** lengths are written two ways, for example `$1.5$ cm` in some generators and `16.25 cm` in others.
- **Label spacing:** the label helpers place labels in figure units, so spacing would change if figure sizes are changed later.
