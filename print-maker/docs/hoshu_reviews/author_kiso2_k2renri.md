Part k2renri (基礎がため 中2・連立方程式) is written. `check.cjs --unit kiso2_k2renri --seeds 30` ends with 「✓ まちがいなし」. Several sheets deviate from the brief's shape (see the table and the not-sure list).

**Files**
- `/home/user/math-dialogue/print-maker/src/tpl_x/x_kiso2_k2renri.js`
- `/home/user/math-dialogue/print-maker/src/presets/hoshu_kiso2_k2renri.js`

**Generators**
All are `kind: 'block'`, level 1, `unit: 'kiso2'`, `sub: 'renri'`. None is `fixed`.

| id | what the step covers |
|---|---|
| `kiso2_renri_check` | Check whether given x, y is a solution of a system (ある・ない). |
| `kiso2_renri_add` | Add the two equations (coefficients like 2 and −2). |
| `kiso2_renri_sub` | Subtract the two equations (equal coefficients). |
| `kiso2_renri_one` | Multiply one equation first, then add or subtract. |
| `kiso2_renri_both` | Multiply both equations (least common multiple). |
| `kiso2_renri_dai1` | Substitution with y=kx or x=ky. |
| `kiso2_renri_dai2` | Substitution with y=kx+m or x=ky+m, written with parentheses. |
| `kiso2_renri_paren` | Systems with parentheses (a line cleaning up the equation is always shown). |
| `kiso2_renri_frac` | Fractions (multiply by the common denominator, shown first). |
| `kiso2_renri_word` | Word problems up to the two equations: price, coins/tickets, sum and difference. |

The steps with solved items have exact-integer solutions, a "which letter to eliminate" line in every 解説, and answer boxes placed so none sits right after a minus sign or stands for a 1. All items in one block differ from each other and from the 【例】.

**Sheets**
Each sheet is 2 steps with no しあげ block, 1 page with a 5-seed-wide fill range per the checker.

| sheet | steps | fill % |
|---|---|---|
| `hoshu_kiso2_renri_1` | check, add | 86–89 |
| `hoshu_kiso2_renri_2` | sub, one | 89–92 |
| `hoshu_kiso2_renri_3` | both, dai1 | 95 |
| `hoshu_kiso2_renri_4` | dai2, paren | 86–89 |
| `hoshu_kiso2_renri_5` | frac, word | 94–99 |

The しあげ blocks are gone on purpose: with 2 steps of 6 items they pushed every sheet onto a second page, and the brief says to use 2 steps only in that case.

To fit one page, practice items are 4 on sheets 2 and 3 (and sheet 1's `add`), but fewer on four steps:
- **`check`** has 2 practice items.
- **`paren`** has 2.
- **`frac`** has 2.
- **`word`** has 2, plus the 2 fill-ins.

On every step the practice items carry their `x=□，y=□` boxes beside the system, so the separate 答 box row is hidden.

**Verification**
- Generators: I dumped and read the check, add, one, both, dai1, dai2, paren, frac and word steps. I read `sub` only through the shared code of `add`, not as its own dump.
- Instances: I read about 60 instances line by line. Answers are also checked inside `gen` (`planFrom` substitutes the solution back into both equations and the multiplied ones; word and coin items check their equations the same way). I did not write a separate Python re-solve.
- Mismatches fixed along the way: a missing `tm` (a stray "1x" in the word-problem 解説), a missing space after "と" in a coin story, and a `both`/`one` draw where the other letter was easier to eliminate (now rejected by a `lcm` filter).
- Images: I viewed sheets 1–5 in the question view and sheet 5 in the answer view. The answer view of every sheet is 2 pages.

**Not sure**
- **Fewer practice items:** the four steps above have 2 practice items, not 4, and the 2 fill-ins are always there. I judged page fit more important than the count.
- **Little room for working:** practice rows leave about 2–4 mm of writing space, so students will work in the margin. That is a trade-off for the 1-page rule.
- **Tight pages:** sheets 3 and 5 sit at 95% and up to 99%, close to spilling at some seeds.
- **Fill-in layout:** some fill-ins (frac, dai2, paren) wrap onto 3 lines. They look acceptable but busy.
- **Negative solutions:** the last practice item of the add, sub, one, dai2 and paren steps may have one negative solution. The 例 for those steps shows only positive solutions.
- **Substitution 例:** dai2's 例 shows only the y=… form, although items also use x=…. dai1's shows only y=2x.
- **Word problems:** the equations are a typed answer in boxes, with the other accepted forms in the answer text. One word item makes the student choose x and y; its answer line is long.
- **Check practice:** `check` practice draws only "yes" or one kind of "no" per item, never a mix beyond 2 items.
- **Paren fill-in 2:** the student writes the cleaned-up equation. Equivalent forms (for example `3y-2x=1`) are not listed in the answer.
