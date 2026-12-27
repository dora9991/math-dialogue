I've finished the 場合の数 part: 16 generators and 4 sheets in the two allowed files. `check.cjs` ends clean with no warnings, and an independent Python re-solve agrees on all 480 dumped instances.

**Files**
- `/home/user/math-dialogue/print-maker/src/tpl_x/x_olym_baai.js`
- `/home/user/math-dialogue/print-maker/src/presets/hoshu_olym_baai.js`

**Generators** (all have `instr: '次の問いに答えなさい。'`, grid 1, sp 36, pts 10; each brute-forces its answer in `gen` and compares it with the closed form shown in the 解説)

| id | level | grade | content | fixed |
|---|---|---|---|---|
| olym_baai_path_via | 2 | 中1から | grid paths through P (or P and Q), product rule | |
| olym_baai_stairs | 2 | 中1から | stair climbing by steps {1,2}, {1,3}, {1,2,3}, or with a broken step | |
| olym_baai_digit_sum | 2 | 中1から | 3-digit numbers with a given digit sum | |
| olym_baai_rect | 2 | 中1から | rectangles / squares / non-squares in a grid (figure) | |
| olym_baai_pigeon | 2 | 中1から | pigeonhole: same colour, a colour limit, pairs with a given sum | |
| olym_baai_path_avoid | 3 | 中1から | grid paths with a blocked point, a blocked street, or "through P and avoiding ×" | |
| olym_baai_map | 3 | 中1から | map colouring, 4 layouts, 3–5 colours | |
| olym_baai_poly_iso | 3 | 中1から | isosceles triangles in a regular n-gon, with or without equilateral ones | |
| olym_baai_not_div | 3 | 中1から | inclusion–exclusion: divisible by none / at least one, or a range M..N | |
| olym_baai_dice | 3 | 中2から | dice products that are multiples, sum of 3 dice | |
| olym_baai_bars | 3 | 中2から | stars and bars: ≥1, ≥0, ≥2, and x+y+z=N | |
| olym_baai_dice_sqrt | 3 | 中3から | √(kab), √(pa+qb), √(10a+b), integer roots of x²−ax+b=0 | |
| olym_baai_map_ring | 4 | 中1から | ring map: cases on whether A and C share a colour | yes |
| olym_baai_poly_angle | 4 | 中3から | right / obtuse / acute triangles from n equally spaced points on a circle | |
| olym_baai_derange | 4 | 中2から | present exchange: derangements d4, d5, and exactly 1 or 2 fixed | yes |
| olym_baai_nonadj | 4 | 中2から | non-adjacent arrangements: gaps method, seats, non-consecutive numbers, A/B not adjacent | |

That is 5 at level 2, 7 at level 3 and 4 at level 4. Two of 16 are `fixed`.

**Sheets** (all `pages: 1`, 1 page with and without answers)

| sheet | contents | last-page fill |
|---|---|---|
| hoshu_olym_baai_1 ① 積の法則・前の数をたす | path_via, stairs, path_avoid, map | 90–97% |
| hoshu_olym_baai_2 ② 図形の中で数える | rect, poly_iso, map_ring, poly_angle | 91–96% |
| hoshu_olym_baai_3 ③ 数の条件で数える | digit_sum, not_div, dice, dice_sqrt | 88–93% |
| hoshu_olym_baai_4 ④ 見方を変えて数える | pigeon, bars, derange, nonadj | 92–95% |

The last `check.cjs` run ends with `結果：✓ まちがいなし`, and the run before it was also clean.

**Verification**
- **Answers:** a Python script solves each problem on its own, by enumeration, from the question text and the figure data. It checked 30 seeds × 16 generators = 480 instances and found 0 mismatches.
- **解説 arithmetic:** a second script checked every equation in the 解説 (985 of them). All hold. Every 解説 has 3–7 lines after 【考え方】, and the last line reaches the answer.
- **Variants:** over 300 draws per generator, every variant appears.
- **Fewest distinct problems:** derange 5 and map_ring 12 (both fixed), dice_sqrt 12, poly_iso 16, poly_angle 18.
- **Reading and images:** I read the 解説 of every variant. I looked at the figures (every map layout, the ring map, all three blocked/must-pass cases, rect, both polygon types), all 4 sheets, and the answer view of sheet 1, whose four answers I checked by hand.

**Fixes made during this verification pass**
- poly_angle (acute): one 解説 line read `11×(5×4)/(2×1)=10 より 110 個`, which is wrong as written. It is now two correct lines.
- The nCk helper now writes the k the text talks about. For example "5 か所から 3 か所" shows `\frac{5×4×3}{3×2×1}` instead of the 5C2 form. Path legs still use the smaller k, which the path 解説 explains.
- Wording fixes:
  - a stray space in path_avoid (`× の地点 から` → `× の地点から`);
  - "どの 2 人も / どの 2 つも" changed to "2 人が / 2 つの数が" when only 2 are chosen;
  - a clearer derange "exactly 1 fixed" line;
  - a shorter arrow explanation in the path 解説.
- bars (all variants) and dice (multiple of 3) had only 2 explanation lines; I added a third.
- Sheets 1 and 2 occasionally ran to 2 pages (1 draw in 10). I shrank the figures and lowered stairs to sp 30. Neither sheet spilled in the last two `check.cjs` runs.

**Not sure**
- The grade spread leans toward 中1から (10, against 4 for 中2から and 2 for 中3から).
- Sheet sp is 30–34 mm, below the 36–48 guideline, so that the figure sheets fit on 1 page. The column beside each figure is extra writing room.
- Fill reaches 95–97%, so it is tight. The app re-draws any 2-page draw, but I can't rule out a rare spill.
- The × mark for a blocked point or street is a small text glyph; it is visible but light.
- The rect figure for a 6×5 grid is fairly small (cells of about 20 px).
- The map 解説 names only the regions already coloured ("A：B，D ととなり合い"), which a student could read as "A touches only B and D".

The scratch scripts are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/olym_baai/`: `dump.cjs`, `dump300.cjs`, `solve.py`, `arith.py`, `variants.py` and `eshapes.py`. They are throwaway and not part of the deliverable.
