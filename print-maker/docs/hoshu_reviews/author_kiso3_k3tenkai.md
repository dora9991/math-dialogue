Track K part `k3tenkai` is written: 10 generators and 5 one-page sheets, 2 steps each, and `check.cjs` ends 「✓ まちがいなし」 with no warnings.

I did not add a 「しあげ」 block to any sheet. The ポイント and 【例】 boxes plus 6 items per step already fill about 90% of the page. I tried one on sheet 1 and it spilled the last 4 items onto a second page, so I dropped them and deleted the しあげ generators. I also did not borrow from the normal `tenkai` generators; they draw coefficients and extra forms the steps do not teach.

**Generators** (`src/tpl_x/x_kiso3_k3tenkai.js`; all level 1, `kind: 'block'`, none `fixed`; each has 2 fill-ins and 4 practice items)

| id | content |
|---|---|
| `kiso3_tenkai_mul` | 単項式 × 多項式, including a negative outer factor |
| `kiso3_tenkai_div` | 多項式 ÷ 単項式 |
| `kiso3_tenkai_pp` | (x+a)(y+b), all four sign combinations |
| `kiso3_tenkai_fm` | 乗法公式 (x+a)(x+b) |
| `kiso3_tenkai_sq` | 乗法公式 (x±a)² |
| `kiso3_tenkai_dif` | 乗法公式 (x+a)(x−a) |
| `kiso3_tenkai_com` | 共通因数でくくる (k, x, kx; the largest factor) |
| `kiso3_tenkai_fac` | かけて ab，たして a+b: the table of pairs is shown in the 例, in the fill-ins and in every 解説 |
| `kiso3_tenkai_sqf` | 平方の公式で因数分解 |
| `kiso3_tenkai_dsf` | 和と差の積で因数分解 |

**Sheets** (`src/presets/hoshu_kiso3_k3tenkai.js`; the sheet title is only 「展開と因数分解 ステップ①」, since the longer title with the content wrapped to two lines)

| sheet | steps | fill |
|---|---|---|
| `hoshu_kiso3_tenkai_1` | mul, div | 92% |
| `hoshu_kiso3_tenkai_2` | pp, fm | 88% |
| `hoshu_kiso3_tenkai_3` | sq, dif | 89% |
| `hoshu_kiso3_tenkai_4` | com, fac | 94–97% |
| `hoshu_kiso3_tenkai_5` | sqf, dsf | 90% |

All five are 1 page in the question view.

**Final check:** `node tools/check.cjs --unit kiso3_k3tenkai --seeds 30` ends 「✓ まちがいなし」.

**Verification:** I dumped every generator with 1 to 3 seeds and read the printed instances, about 40 items in all, checking each against its question text and 解説 by hand. No mismatches. I looked at sheets 1, 2, 4 and 5 as images, and at sheet 4 in the answer view. I did not look at sheet 3 as an image, and I did not run `show.cjs presets`. I did not write a separate script to re-solve items.

**Not sure:**
- Sheet 4 is at 94–97% and could tip onto a second page with some seeds, although `check.cjs` reports 1 page. Its answer view runs to 3 pages because the pair tables in the 解説 are long.
- In the `fac` fill-in for the mixed-sign case, I wrote `(x-\ana)(x+\ana)`, so a box sits right after a minus sign. It only ever holds a positive number there, but the layout gives away the signs.
- Sheets 2 and 3 stay at 88–89% however much I raise `sp`; the row height seems to be set by the answer box. I left them as they are.
- A few items inside one block use the same coefficient, for example `(x+8)²` and `(x−8)²` in `sq`. They are different problems under the numeric keys, but a reviewer may find them similar.
- The 【例】 of `fac` runs to 3 lines (a heading line, the pair table, the negative case). That is more than the 2–3 line guideline, but the brief asks for the table to be shown in an example.
- `(x+a)(y+b)` uses the letters x and y only; every other step uses x only.
