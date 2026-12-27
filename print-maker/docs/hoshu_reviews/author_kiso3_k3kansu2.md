The part is done: 8 step generators and 4 one-page sheets, and the final `node tools/check.cjs --unit kiso3_k3kansu2 --seeds 30` ends with 「✓ まちがいなし」. I only touched the two part files.

Sheets 3 and 4 are tight: sheet 3 prints at 95% and sheet 4 at 98%, so a student's wording change could tip them onto a second page.

Because of the page limit, several steps have fewer practice items than the brief's 2 fill-in + 4 practice. No しあげ is on any sheet.

**Generators** (`src/tpl_x/x_kiso3_k3kansu2.js`; all level 1, `kind: 'block'`, none `fixed`)

| id | what it covers | items |
|---|---|---|
| `kiso3_kansu2_val` | put x into y=ax² (negative x and negative a included) | 2 fill-in + 4 practice |
| `kiso3_kansu2_eqa` | find a from x and y, then write the equation | 2 + 4 |
| `kiso3_kansu2_tab` | fill in an x/y table (x = −3…3; x and −x give the same y; x=0 gives y=0) | 2 + 2 |
| `kiso3_kansu2_dir` | opens up or down; narrower or wider by |a| | 2 + 4 |
| `kiso3_kansu2_gr` | read a lattice point from the parabola figure, then find a (the figure shows exactly one point to read; a=−1/2 appears only in practice) | 2 + 1 |
| `kiso3_kansu2_rng` | range of y when the x range excludes 0 | 2 + 2 |
| `kiso3_kansu2_rng0` | range of y when the x range includes 0 (0 is the minimum or maximum, including 0 as an endpoint) | 2 + 2 |
| `kiso3_kansu2_rate` | rate of change as (y increase) ÷ (x increase), with no formula | 2 + 2 |

**Sheets** (`src/presets/hoshu_kiso3_kansu2.js`; ids `hoshu_kiso3_kansu2_1` to `_4`, each 1 page, subtitle `基礎がため 中3・関数 y=ax²`)

| sheet | title | steps | fill % |
|---|---|---|---|
| 1 | y=ax² ステップ①　y の値と a | `val`, `eqa` | 92–95 |
| 2 | y=ax² ステップ②　表と開き方 | `tab`, `dir` | 91 |
| 3 | y=ax² ステップ③　グラフ・変域 | `gr`, `rng` | 95 |
| 4 | y=ax² ステップ④　変域・変化の割合 | `rng0`, `rate` | 98 |

The titles are shortened so they stay on one line.

**Why there is no しあげ:** the originals `kansu2_eq`, `kansu2_graph_read`, `kansu2_range` and `kansu2_rate` can draw fractional a, and `kansu2_range` can also draw 0-including ranges before step ④ has taught them, so they could not be borrowed. I did not write my own `shiage` generators because two steps already fill each page.

**Checks**
- `check.cjs` at `--seeds 30` gave no errors and no warnings. An earlier 8-seed run warned that `gr` had only 7 variants; at 30 seeds that warning is gone.
- I re-solved about 24 instances by hand from the question text: `val` 2, `eqa` 6, `rng0` 8 (two seeds), `rate` 4, `dir` 6. I found no mismatches, and the answer order matches the box order. I did not re-solve `tab`, `rng` or `gr` instances, only the `gr` dump text.
- I looked at sheet images for sheets 2, 3 and 4, but not sheet 1, and I did not open any answer view (`--view x`). The graph figures were only seen at sheet-3 size.

**Not sure**
- **Graph figures:** I saw them at sheet-3 size and they look right, but I did not inspect label spacing closely, and I did not look at the answer view.
- **Fewer practice items than the brief** (2–4 instead of 4, and 1 in `gr`) so each page fits.
- **`gr` has little variety:** `check.cjs` flagged only 7 distinct variants at 8 seeds, and the figures are small (about 188 px wide).
- **Table practice:** the `tab` practice items still print an empty 答 box although the blanks are in the table; I found no way to hide it.
- **Wording not checked by a second reader:** the `rng` ポイント and the 解説 reasoning in `rng0`.
- **Last two lines of the sheet 4 ポイント box** wrap awkwardly.
- **Answer-form hints:** I did not add 「でもよい」 hints to the answer keys, for example `y=x²` versus `y=1×x²`.
