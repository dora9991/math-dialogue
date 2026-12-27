Track K, unit `fuku`, part `zukei` is written: 8 steps on 4 sheets, each sheet exactly 1 page in the question view. The final `check.cjs --unit fuku_zukei` run reported no warnings. Sheets 1 and 4 (question view for 1, answer view for 4) were checked by eye after the last edits. The answer views of sheets 2 and 3 and a second seed of some figure steps were not re-viewed after the last edits.

Files changed: `src/tpl_x/x_fuku_zukei.js` and `src/presets/hoshu_fuku_zukei.js`.

## Generators
All are `kind:'block'`, level 1, grid 3, with 6 items each: 2 fill-ins, 1 figure practice item and 3 text-only practice items, except where noted. None is fixed; all randomise per seed.

| id | description |
|---|---|
| `fuku_zukei_menseki_heiko` | Area of rectangle and parallelogram. Figures with height dashed from the top-left vertex. |
| `fuku_zukei_menseki_sankaku` | Triangle area, including right triangles, with the "÷2" form. |
| `fuku_zukei_menseki_daikei` | Trapezoid, written as (上底＋下底)×高さ÷2, and rhombus with diagonals. |
| `fuku_zukei_en_enshu` | Circumference with π = 3.14. One fill-in gives the diameter, the other gives the radius and asks for the diameter first. |
| `fuku_zukei_en_menseki` | Circle area with π = 3.14. The diameter-given cases are practice items. |
| `fuku_zukei_taiseki` | Volume of cuboid and cube, with a hand-drawn oblique cuboid figure. |
| `fuku_zukei_kaku_sankaku` | Angle x in a triangle or quadrilateral. Fill-ins use the sum form `a+b+c=…`, `x=180−…`. |
| `fuku_zukei_kaku_taicho` | Angles on a straight line and vertical angles. Includes a line figure and a crossing-lines figure. |

## Sheets
All sheets use `kind:'hoshu'` and subtitle `小学校の復習・図形`.

| sheet | name | pages | last-page fill |
|---|---|---|---|
| `hoshu_fuku_zukei_1` | 図形 ① 四角形と三角形の面積 | 1 (answer view 2) | 88–93% |
| `hoshu_fuku_zukei_2` | 図形 ② 台形・ひし形の面積と円周 | 1 (answer view 2) | 92–96% |
| `hoshu_fuku_zukei_3` | 図形 ③ 円の面積と体積 | 1 (answer view 2) | 91–93% |
| `hoshu_fuku_zukei_4` | 図形 ④ 角 | 1 (answer view 2) | 94–99% |

The last lines of `check.cjs` report 結果：✓ まちがいなし. `show.cjs presets --unit fuku_zukei` lists the 4 sheets with 12 questions each. Points show as 0 for all items.

## Verification
- **Re-solved:** about 36 printed instances, at least 4 per step, across several seeds. I found no mismatches.
- **Fixes during writing:**
  - quadrilateral and `G2.ang` argument order;
  - labels touching slanted edges on the triangle and parallelogram;
  - overflow past one page;
  - items that equalled the 【例】 (excluded by key: rectangle 4×6, parallelogram 8×5, trapezoid 4-8-5, rhombus 8×6, circle diameters 6 and 10, circle-area radii 4 and 5, angle pairs 50-60, 70°-type items).
- **Viewed:** sheet 1 question view, and sheet 4 answer view (seed 5). Figures in other steps were viewed in several seeds earlier, before the last tuning edits.

## Not sure
- After the last edits I did not re-view the answer view of sheets 2 and 3, or a second seed of the parallelogram and triangle figures. Page fill is only measured by `check.cjs`, and sheet 4 can reach 99%, so an unusually long instance could spill onto a second page.
- In sheet 4 step 8 the fill-in `対頂角 x=□°` shows its answer without the ° sign, while the other fills show it.
- Trapezoid and rhombus figures were checked in earlier seeds only.
- The cuboid and angle figures are hand-built (oblique projection, `angMark`). The angle labels are inside their angles, but small crossing-line labels such as ⑨ are tight.
