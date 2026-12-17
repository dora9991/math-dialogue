I wrote the 式と計算 part of track O: 16 generators and 4 sheets, in the two files the brief allows. The final `node tools/check.cjs --unit olym_shiki --seeds 60` passes with no warnings. A separate Python solver re-solved 480 printed instances (30 seeds × 16 generators) and found 0 mismatches.

**Generators** (every one is `instr: '次の問いに答えなさい。'`, `grid: 1`, `sp: 40`, `pts: 10`; none are `fixed`)

| id | level | grade | kind | description |
|---|---|---|---|---|
| olym_shiki_kufu_bunpai | 2 | 中1 | 小問 | a×b−(a−1)(b+1), sums of rotated digits, 9+99+999… type sums |
| olym_shiki_alt_sum | 2 | 中1 | 小問 | 1−2+3−…, n−(n−1)+…, 1−3+5−…, 1+2−3+4+5−6… |
| olym_shiki_telescope | 2 | 中1 | 小問 | sums of 1/(k(k+d)), written as products or as plain denominators |
| olym_shiki_alt_sq | 3 | 中3 | 小問 | 1²−2²+3²−… using the difference of squares |
| olym_shiki_kufu_sq | 3 | 中3 | 小問 | (x−j)(x+j)−(x−k)(x+k), p²−q², ∏(1−1/k²) |
| olym_shiki_four_prod | 4 | 中3 | 小問 | √(n(n+1)(n+2)(n+3)+1) and a d=2 version (+16) |
| olym_shiki_recip | 3 | 中3 | 小問 | from x±1/x or x²−kx+1=0, find x²+1/x², x³+1/x³, x⁴+1/x⁴ |
| olym_shiki_sym | 2 | 中3 | 小問 | symmetric expressions from x+y and xy, from a±√b, or from x−y |
| olym_shiki_lin_count | 3 | 中2 | 小問 | number of solutions of ax+by=c (positive, ≥0, or a shopping story) |
| olym_shiki_absmin | 3 | 中1 | 小問 | minimum of Σw\|x−a\| using distances on a number line (point or range) |
| olym_shiki_magic | 2 | 中1 | 小問 + figure | 3×3 magic square, find ア (center ×3 = line sum) |
| olym_shiki_avg_speed | 2 | 中1 | 小問 | average speed for a round trip or 3 legs, required return speed, average test score |
| olym_shiki_clock | 3 | 中1 | 小問 | clock hands: angle at a time, overlap, opposite, right angle (earlier or later) |
| olym_shiki_sys_sum | 3 | 中2 | 小問 | add or subtract equations to get x+y+z; cyclic 3- and 4-variable systems |
| olym_shiki_group | 4 | 中1 | 小問 | sequences split into groups (integers, odd numbers, fractions, 1,1,2,1,2,3…) |
| olym_shiki_fukumen | 4 | 中1 | 小問 + 筆算 figure | cryptarithms with unique solutions (ABC+AB+A, AB+BC+CA, ABC×k=repdigit, ABC−CBA) |

Level spread is 6 / 7 / 3 (level 2 / 3 / 4). Grade spread is 中1: 9, 中2: 2, 中3: 5.

**Sheets** (all 1 page, 1 page with answers too)

| sheet | name | sp | fill (final run) |
|---|---|---|---|
| hoshu_olym_shiki_1 | 式と計算 ①　計算のくふう | 40 | 92–94% |
| hoshu_olym_shiki_2 | 式と計算 ②　規則を見つける | 38 | 93–98% |
| hoshu_olym_shiki_3 | 式と計算 ③　式の値 | 38 | 93–99% |
| hoshu_olym_shiki_4 | 式と計算 ④　見方を変える | 36 | 96–98% |

**Verification**
- **Final check.cjs, last lines:** `hoshu_olym_shiki_4 1p（解答つき 1p） 4問 最後のページ 96〜98%` / `結果：✓ まちがいなし`.
- **Python re-solve:** the solver works only from the printed question and figure. It reads the magic square and the 筆算 from the figure data, then solves them by linear algebra or by trying every digit assignment. Other problems are solved by exact fractions, brute force, or a different method from the 解説.
  - The first run reported 67 mismatches. All were bugs in my solver: the wrong path into the figure data, and decimal answers such as 時速 9.6 km or 169.5° not being read. None were generator errors.
- **解説 read line by line:** 4 seeds of every generator (64 instances), plus one instance of each variant the 4 seeds did not show.
- **Images looked at:** all 4 sheets, sheet 3 with 解説, sheet 4 with answers, and the magic square and 筆算 figures.

**Fixed during verification**
- Sheet 4 had dropped to sp 34, below the brief's 36–48. It is back to 36; I made room by shortening the 覆面算, 3-leg average-speed, absmin and clock question texts.
- absmin:
  - the 3-point case now reads naturally (it said "どの組も" with only one pair);
  - zero-distance pairs are left out of the wording;
  - a missing 「が」 was added.
- sys_sum, 3-equation case: the 解説 had no closing 「よって」 line; added.
- 覆面算 ABC−CBA: the 解説 skipped why the list stops at 891 (990 was missing without reason); added "A−C は 9 以下".
- recip: added a closing 「よって」 line for the two-value variants, and widened the k ranges for more distinct problems.
- group: removed a stray space in 「59 番目の奇数 は」.

**Not sure**
- Grades lean towards 中1 (9 / 2 / 5), and 中2 is thin. The labels are honest, but the brief asked for a spread.
- Fill is tight on sheets 2–4 (up to 98–99%). An earlier run showed sheet 4 going to 2 pages in 1–2 draws out of 10; the app re-draws when that happens. The last two runs were clean.
- Sheets 2–3 use sp 38 and sheet 4 uses sp 36, both at the low end of 36–48.
- 覆面算 variety: the ABC−CBA variant is always the same problem (954), and ABC×k has only 3 problems. 24 of 30 instances are distinct, so two copies of sheet 4 share this problem roughly 4% of the time. clock (22/30) and recip (23/30) are also on the low side.
- That is 16 generators against "about 15"; sys_sum is the extra one beyond the parts list.
- absmin uses \|a\| notation, which is high-school notation. Each question explains it.
- Some answers are decimals (時速 9.6 km, 169.5°). This is intended, but you may want only whole numbers.
- One kufu_sq 解説 line leaves 36/2 unreduced in an intermediate step. It is correct.
- Level 2/3/4 choices are my judgement.
- The full 解説 view of a sheet runs to 2 pages. check.cjs only measures the answer view, and I did not compare with baai.

**Files** (changed only with Edit/Write, no git, no build.cjs)
- `/home/user/math-dialogue/print-maker/src/tpl_x/x_olym_shiki.js`
- `/home/user/math-dialogue/print-maker/src/presets/hoshu_olym_shiki.js`

The solver and its helper scripts are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/olym_shiki/`; the main one is `solve.py`.
