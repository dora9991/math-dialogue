I wrote the k2shiki part: 10 steps and 3 しあげ generators, in 5 one-page sheets. `check.cjs --unit kiso2_k2shiki --seeds 30` ends with 「✓ まちがいなし」 and no warnings.

I looked at sheets 1, 3 and 5 as images (3 and 5 before the last edits), but not sheets 2 and 4, nor any sheet in the answer view. I re-solved about 40 printed instances by hand across all 10 step generators and found no wrong answers. The three しあげ generators and several 解説 lines I only read, and the figures in the 解説 for negative multipliers and fractions I did not re-solve.

**Generators** (`src/tpl_x/x_kiso2_k2shiki.js`; all `kind: 'block'`, level 1, none `fixed`)

| id | what it teaches |
|---|---|
| `kiso2_shiki_terms` | terms and degree of a polynomial |
| `kiso2_shiki_like` | collecting like terms in two letters |
| `kiso2_shiki_add` | adding polynomials |
| `kiso2_shiki_sub` | subtracting polynomials |
| `kiso2_shiki_nummul` | number × polynomial, including a negative multiplier |
| `kiso2_shiki_frac` | adding and subtracting fraction-form expressions (通分) |
| `kiso2_shiki_mulm` | multiplying monomials |
| `kiso2_shiki_divm` | dividing monomials (÷ as multiplying by the reciprocal, then cancelling) |
| `kiso2_shiki_val` | value of an expression in two letters |
| `kiso2_shiki_eq` | solving an equation for a letter (move the term, or divide by the coefficient) |
| `kiso2_shiki_shiage1`, `_shiage2`, `_shiage4` | own しあげ blocks, 2 items each |

- **しあげ:** I did not borrow any original `shiki` generator. They draw forms the steps never teach (powers, negative leading coefficients, fractional coefficients), so I wrote my own.
- **Step layout:** each step has 2 fill-in items and 4 practice items. Every practice item has the same form as the 例 or the fill-ins.
- **Distinctness:** no item repeats within a block or equals the 例.
- **Answer notes:** two-term answers carry 「項の順はちがってもよい」, and the 等式の変形 answers also accept `y=-3x+7`.

**Sheets** (`src/presets/hoshu_kiso2_k2shiki.js`; `units: ['shiki']`)

| id | name | steps | pages | fill |
|---|---|---|---|---|
| `hoshu_kiso2_shiki_1` | ステップ①　項と次数・同類項 | terms, like, しあげ | 1 | 91–96% |
| `hoshu_kiso2_shiki_2` | ステップ②　多項式の加減 | add, sub, しあげ | 1 | 89% |
| `hoshu_kiso2_shiki_3` | ステップ③　数×多項式・分数 | nummul, frac | 1 | 87% |
| `hoshu_kiso2_shiki_4` | ステップ④　単項式の乗除 | mulm, divm, しあげ | 1 | 87% |
| `hoshu_kiso2_shiki_5` | ステップ⑤　式の値と変形 | val, eq | 1 | 77% |

Sheets 3 and 5 are two steps only, with no しあげ. With 2 items it spilled to a second page (the fraction fill-ins are tall), and the brief allows this.

**Not sure**
- Sheet 1 sits at 96% in the worst seed. It stayed on one page across the 30 seeds, but it is the tightest sheet. Sheet 5 at 77% is on the loose side.
- Sheets 1, 2 and 4 now have only 2 しあげ items, not 4, to fit the page.
- 等式の変形 packs two kinds into one step (move the term; divide by the coefficient), where the brief says one kind per step. It is one step because the part must come to 10. In practice, solving for `x` never appears, and `3y+x=7 [x]` was dropped because the 例 only shows solving for `y`.
- In the 通分 step, denominators are always a pair like 2 and 4, or 3 and 6, so the multiplier is always 2. Pairs like 2 and 3 are not covered.
- In the 式の値 step, I did not include "simplify first, then substitute", which the real unit has. It is direct substitution only, with a negative `b` shown in the 例.
- The 項と次数 step uses polynomials with an `a²b` term in one practice item (3 次式). The 例 only goes up to degree 2, though the ポイント's rule (count the letters) covers it.
- 項と次数 fill-in ① wraps awkwardly: the boxes sit on a second line.
- In 数×多項式, the practice item with a negative multiplier and a plain `+` inside, like `-4(2b+2y)`, is not shown directly in the 例. The 例 shows only `-2(3a-b)`.
- Sheet titles are shortened to avoid wrapping.

Files are in `/home/user/math-dialogue/print-maker`:
- `src/tpl_x/x_kiso2_k2shiki.js`
- `src/presets/hoshu_kiso2_k2shiki.js`

Screenshots are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/kiso2_k2shiki/` (`s1.png`, `s3.png`, `s5.png`).
