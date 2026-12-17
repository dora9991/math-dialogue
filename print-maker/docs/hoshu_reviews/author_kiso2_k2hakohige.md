The k2hakohige part is written: 10 step generators and 5 one-page sheets. `check.cjs --unit kiso2_k2hakohige --seeds 30` ends with 「✓ まちがいなし」 with no warnings.

Two things differ from the brief. There is no しあげ block on any sheet; each sheet is 2 steps only. With しあげ, every sheet spilled onto a second page, so I removed the own しあげ generators I had written. Sheets 2–5 also have 2 practice items per step instead of 4, because the multi-line fill-ins and figures take too much height. Only sheet 1 keeps 6 items per step.

**Generators** (`src/tpl_x/x_kiso2_k2hakohige.js`; all `kind: 'block'`, level 1, `unit: 'kiso2'`, `sub: 'hakohige'`, not `fixed`):

| id | content |
|---|---|
| `kiso2_hakohige_med_odd` | median, odd count: sort, take the middle |
| `kiso2_hakohige_med_even` | median, even count: average of the middle two (includes a .5 case) |
| `kiso2_hakohige_split` | split sorted data into 前半 and 後半 (odd count: remove the median) |
| `kiso2_hakohige_quart_even` | quartiles, n = 6 and 8 |
| `kiso2_hakohige_quart_odd` | quartiles, n = 5 to 9, including unsorted data |
| `kiso2_hakohige_range_iqr` | 範囲 and 四分位範囲, with Q1 and Q3 given in the question |
| `kiso2_hakohige_read` | read the five values from a 2-row box plot |
| `kiso2_hakohige_read_range` | 範囲 and 四分位範囲 from a 2-row box plot |
| `kiso2_hakohige_compare` | compare two box plots (median, range, IQR, max, min) |
| `kiso2_hakohige_hist` | histogram: find the median class by cumulative frequency, then pick the matching box plot (ア〜ウ) |

**Sheets** (`src/presets/hoshu_kiso2_k2hakohige.js`; `kind: 'hoshu'`, subtitle `基礎がため 中2・データの分布`):

| id | steps | pages | fill |
|---|---|---|---|
| `hoshu_kiso2_hakohige_1` | ① median, odd and even | 1 | 94% |
| `hoshu_kiso2_hakohige_2` | ② split; quartiles, even count | 1 | 91% |
| `hoshu_kiso2_hakohige_3` | ③ quartiles, odd count; 範囲・四分位範囲 | 1 | 96% |
| `hoshu_kiso2_hakohige_4` | ④ read the box plot; 範囲・四分位範囲 from the plot | 1 | 97% |
| `hoshu_kiso2_hakohige_5` | ⑤ compare box plots; histogram and box plot | 1 | 96–97% |

Sheets 3–5 are above the 85–95% target, and sheet 5 is at the edge of one page. Each sheet's answer view runs to 2 pages. I looked at sheets 1, 2, 4 and 5, and the answer view of sheet 5, in images. Sheet 3 and the remaining answer views were not viewed; sheets 1 and 3 were checked only through `check.cjs`.

**Verification.** I re-solved about 24 instances by hand from the dumped question text: `quart_odd` (2 seeds), `quart_even` (2 seeds), `read` (2 seeds), `compare` (2 seeds), `range_iqr` (1 seed) and `hist`/`compare`/`read` as printed on the sheet-5 images. No mismatches. I did not dump `med_odd`, `med_even`, `split` or `read_range` separately. I did not write a script for this check.

**Not sure**
- Step 4's ポイント and 【例】 show only integer answers, but the last practice item may give .5 (for example 11.5). The unit notes allow .5, but a weak student gets no hint of it in that step.
- In `compare` and `hist`, the boxes hold 1 or 2 (「大きいのは □ 組」). This follows the brief's "a box must never stand where its answer would be 1" in letter only if it is read as being about coefficients. Say if you read it more strictly.
- Step 3 (`split`) is the only one without a fill-in that shows the pattern for odd counts beyond the 【例】; its 4 items are 2 fill-ins (6 and 7 values) plus 2 practice items.
- In `read` and `read_range` each box plot has only 2 rows, so item wording can repeat across seeds ("2 組の中央値を答えなさい。"). They are never repeated within one sheet.
- In the box-plot figures, values sit on multiples of 5 with labels every 5. I judged this readable, but I did not enlarge the figure. In sheet 5 the ア〜ウ plot is scaled to 0.62, so its labels are small.
- Sheet 1 is the only sheet with 6 items per step (12 in total), so it is not uniform with the others.

Files are in `/home/user/math-dialogue/print-maker`:
- `src/tpl_x/x_kiso2_k2hakohige.js`
- `src/presets/hoshu_kiso2_k2hakohige.js`
