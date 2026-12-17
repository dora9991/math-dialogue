The `kiso2` / `k2shoumei` part is written and `check.cjs --unit kiso2_k2shoumei --seeds 30` ends 「✓ まちがいなし」 with no warnings. The 10 steps are there, but the sheets have no しあげ block, because it did not fit on one page. I only touched the two files named in the brief, and followed the shell rules.

## Generators (`src/tpl_x/x_kiso2_k2shoumei.js`)
All are `unit: 'kiso2'`, `sub: 'shoumei'`, `kind: 'block'`, level 1, not `fixed`. Each has a figure unless noted.

| id | what it teaches | figure |
|---|---|---|
| `kiso2_shoumei_iso_base` | 頂角→底角 | isosceles triangle with equal-side ticks |
| `kiso2_shoumei_iso_apex` | 底角→頂角 | same |
| `kiso2_shoumei_bisector` | 頂角の二等分線 (BD, BC, ∠BAD, ∠ADB) | triangle with AD and equal-angle marks |
| `kiso2_shoumei_equilateral` | 正三角形 (周, 1辺, 60°) | triangle with three tick marks |
| `kiso2_shoumei_right_congr` | 斜辺を答える and ア/イ for the 直角三角形の合同条件 | two right triangles ABC and DEF |
| `kiso2_shoumei_para_side` | 平行四辺形の対辺, 対角線は中点で交わる | parallelogram with diagonals and O |
| `kiso2_shoumei_para_angle` | 対角, となり合う角の和 180° | parallelogram |
| `kiso2_shoumei_para_cond` | 平行四辺形になる条件: 穴うめ (対辺/対角/中点) and ○× with decoys (AC=BD, たこ形, 等脚台形) | none |
| `kiso2_shoumei_special` | 長方形・ひし形・正方形 | rectangle and rhombus with right-angle and equal-side marks; the square has no figure |
| `kiso2_shoumei_area` | 平行線と面積 | trapezoid with parallel marks, dashed heights, diagonals and O |

Each step is 2 fill-in items plus 2 practice items.

## Sheets (`src/presets/hoshu_kiso2_k2shoumei.js`)
All five are 1 page in the question view. The answer view is also 1 page, except sheet 5 (2 pages).

| id | name | fill % (question view) |
|---|---|---|
| `hoshu_kiso2_shoumei_1` | ステップ①　底角と頂角 | 83–90 |
| `hoshu_kiso2_shoumei_2` | ステップ②　二等分線と正三角形 | 88 |
| `hoshu_kiso2_shoumei_3` | ステップ③　直角三角形と平行四辺形 | 88–89 |
| `hoshu_kiso2_shoumei_4` | ステップ④　平行四辺形の角と条件 | 85–88 |
| `hoshu_kiso2_shoumei_5` | ステップ⑤　特別な四角形と面積 | 90 |

## Checking
- I read the dumps of 6 of the 10 generators (bisector, right_congr, para_cond, para_side, para_angle, special, area) at 2–3 seeds each and checked the answers and 解説 by hand. No mismatches. I did not re-read the iso_base, iso_apex and equilateral dumps.
- `iso_base` and `iso_apex` check the 180° sum with `chkEq` inside `gen`. The other generators rely on the answers being built from the same variables, with no independent check.
- I looked at screenshots of sheets 1–5 in the question view. I looked at no answer view and no figure in the answer view.

## Where I deviated from the brief
- **No しあげ block, and 2 practice items per step instead of 4.** With the figures and the ポイント box a step takes about 40% of a page. The borrowable shoumei originals also draw forms the steps do not teach. I wrote and then removed five own しあげ generators.
- **Step 9 has two shapes in the figure, not three.** With the square included the figure was cramped and its labels overlapped. The square appears only in the text of items 1 and 2.

## Not sure
- **Titles wrap to two lines** on every sheet. 「三角形と四角形 ステップ①」 alone nearly fills the title line.
- **The ●-on-arc equal-angle marks in `bisector`** are small and sit close to the arc.
- **The figure is not to scale for the values in the text**, because it is shared and drawn at a typical shape (apex angle, parallelogram ∠B, and so on). The parallelogram has ∠B acute and ∠A obtuse, and the angles I give match that, but the text values still differ from the drawn angle.
- **`right_congr` keeps ABC/DEF for the ア/イ items**, and its 斜辺 items use other letters (XYZ, KLM, GHI, LMN) so they do not clash with the figure. The 例 uses PQR/STU.
- **`para_cond` is all text.** The ポイント lists the conditions in two long lines.
- **The sheet 5 answer view is 2 pages**, and the 解説 lines in `special` are long.
- **`area` has only 4 question types.** Item 3 (△ABD → △ACD) is the reverse of fill-in item 1.

The scratch note is at `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/kiso2_k2shoumei/notes.md`.
