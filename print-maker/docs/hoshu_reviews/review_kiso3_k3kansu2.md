## Review: kiso3_k3kansu2 (中3・関数 y=ax²), 8 step generators and 4 sheets

### 1. Summary
I looked at all 8 generators. I solved about 110 items by hand: 2 seeds per generator plus every item on the 4 sheet images (question and answer views). A script checked 1110 more items over 30 seeds (val 180, eqa 180, tab 120, dir 180, gr 90, rng 120, rng0 120, rate 120). **Wrong answers: 0.** Every 解説 is true for its instance and ends at the answer. Every 「順に…」 follows the order of its boxes. No box after a minus sign can hold a negative number (rate fill-in (2) uses `□−(□)`). `check.cjs` ends with 「✓ まちがいなし」.

### 2. Problems (most serious first)
"Seeds" means seeds 500–529 unless another seed is named.

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| GIVEAWAY (b) | tab | 31338, plus 13 of 30 seeds (502–506, 511, 512, 518, 519, 522, 523, 526, 529) | A table uses the same a as a fill-in, so the table prints the fill-in's answers. Example (31338): fill-in (1) 「y=2x² で x=3 のとき … x=−3 のとき」 (answers 18, 18), and table (3) 「y=2x² の表」 prints 18 under x=−3 and x=3. Fill-in (2) y=−3x² (−12) is printed in table (4) the same way. Table (3) with y=2x² also repeats the 例 (x=±1 → 2). | Draw the table a's different from both fill-in a's, and not 2. |
| DUPLICATE OF 例 | eqa | Sheet 1 ⑩ 「x=2 のとき y=−12」; sheet-1 answer view ⑧; 31338 (2); 8 of 30 seeds | The numbers are those of 例 2 「x=−2 のとき y=−12 → 4a=−12，a=−3」. Only the sign of x differs, so the answer y=−3x² can be copied from the 例. Seed 512 (5) (x=−3, y=18) copies 例 1 the same way. | Exclude the (x², y) pairs (4, −12) and (9, 18). |
| DUPLICATE | rng | Sheet 3 ⑥; sheet-3 answer view ⑥; 31338 (4); seeds 500, 501, 503, 512, 513, 528 | Sheet 3 ⑥ 「y=2x² で，x の変域が −3≦x≦−1」 gives 2≦y≦18, the answer of 例 1 (mirrored range). In the sheet-3 answer view, ⑥ y=4x², −4≦x≦−2 mirrors fill-in ④ 2≦x≦4 (both 16≦y≦64). 31338 (4) y=−x², 1≦x≦3 mirrors 例 2. | Make items distinct on (a, {\|p\|, \|q\|}) against the 例 and against each other. |
| DUPLICATE | val | Sheet 1 ⑤⑥; seeds 505, 511, 517, 522, 523, 525; 31338 (2)/(3) | Sheet 1 has ⑤ 「y=−5x²，x=2」 and ⑥ 「y=−5x²，x=−2」, both −20. In 8 of 30 seeds, two items share a and ±x. About 15 of 30 seeds contain the 例's a with ±x (a=2, x=−4 → 32; a=−3, x=2 → −12). | Make items distinct on (a, \|x\|) and against the 例. |
| SCOPE | dir | All seeds; sheet 2 ⑨⑩ | The 例 shows only 「y=3x² と y=6x² では…せまく開く」 (both positive). Item (6) compares mixed signs in 30 of 30 seeds (31337 (6): 「y=−2x² と y=5x² のうち，広く開くのは」). 広く is asked in (5) or (6) in 26 of 30 seeds. On sheet 2, ⑨ and ⑩ both ask 広く. | Add to the 例: 「y=−4x² と y=2x² では，絶対値が小さい 2 の方が広く開く」. |
| SCOPE / fading | rate | 30 of 30 seeds; sheet 4 ⑦ | Practice (3) always has negative x (sheet 4 ⑦ 「x が −2 から −1 まで」). It needs −1−(−2) and gives a negative y-increase with a>0. Neither the 例 nor the fill-ins show negative x. Help also drops from 9 boxes straight to none. | Give one fill-in negative x, or add a 例 line with it. Put a light scaffold on the first practice item. |
| LAYOUT | rate, rng0, eqa practice | All seeds | The writing space is 12–13 mm (one line). A rate item needs 3–4 lines: two y values, two increases and a division. Sheet 4 is 98% full. | Give more space (about 30 mm for rate). Make room by compacting the rng0 fill-in, below. |
| FIGURE | gr | 31337, 31338; sheets | On the sheet each graph is about 34 mm wide: about 4 mm per grid unit, tick numbers about 2.5 mm high. y-axis labels are moved around the curve inconsistently: 「1」 sits at x≈−1.5 (31337 (1)); 「2」 sits right of the axis touching the curve (31338 (1)); −1…−4 are shifted left of the other labels (31337 (2)). | Enlarge the figures (2 per row). Keep all y labels in one column off the curve. |
| WORDING / answer form | eqa, gr, dir | Sheet-1 answer view ⑫ 「y=−x²」; sheet 3 ③ 「y=x²」; dir (3) | a=±1 occurs, but no 例 shows that a=1 is written y=x², not y=1x². | Add the hint to the 例 or the answer key, or avoid a=±1 in eqa and gr. |
| FADING | gr | Sheet 3 | Both fill-ins use x=1, so a=y directly. Practice ③ then needs ÷4, and a can be −1/2 (10 of 30 seeds). | Force one fill-in to x=2. |
| LAYOUT | tab | All | Each table practice item prints a 答 box although the blanks are in the table. | Hide it, or label it 「表に書きこむ」. |
| MINOR | tab | About 45 of 60 tables (e.g. 31337 (3)) | Every blank can be copied from its mirror cell (31337 (3): blanks at −1, 2, 3; 1, −2, −3 printed), so no a·x² is computed. | Leave at least one blank whose mirror cell is also blank. |
| LAYOUT | rng0 fill-in, val ポイント, tab 例 | Sheets 4, 1, 2 | Line breaks mid-phrase: 「x=4 のとき / y=□」 (sheet 4 ①②), 「2 / 乗」 (val ポイント), 「x=0 のとき / y=0」 (tab 例). | Put one x per line; shorten the text. |

### 3. Sheets
The 4 sheets (4 sheets with 8 steps, as `HOSHU_PARTS.md` asks for k3kansu2) each print on one page in question view; `check.cjs` reports them 91–98% full. Answer views take 1–2 pages. The teaching order is right: val → eqa → tab/dir → gr/rng → rng0/rate. Nothing is clipped or overlapping. Each ポイント fits in 2 lines (full-width, not short). Leaving out しあげ is justified. The problems are on paper: the tab giveaway, the duplicates, one-line writing space on sheets 3–4, and small graphs. A teacher would hand these out after those fixes.

### 4. What I could not check
- The gr figure data is cut off in the dump. Whether the curve passes through the dotted point I checked by eye only (31337, 31338, 501, and both sheet views). The script checked that the point named in the 解説 is a lattice point inside the grid and that it matches the answer.
- I did not compare notation with the real unit's basic problems.
- I did not read the generator source.

### 5. Judgement
**Is each step small enough for a weak student?**
- val: yes.
- eqa: yes.
- tab: yes, but the practice often becomes copying from the mirror cell.
- dir: slightly too big. Up/down and narrow/wide are in one step, and 広く and mixed signs are not shown in the 例.
- gr: yes, but it has only 1 practice item.
- rng: yes.
- rng0: yes. The fill-in is long but well guided.
- rate: too big a jump. It goes from 9 boxes to no help, and the practice adds negative x.

**Author's doubts:**
- Sheets 3 and 4 are tight (95%, 98%): **keep** the one-page layout, but the practice space is too small. Compact the fill-ins instead of adding pages.
- Fewer practice items than the brief asks: **keep**. The page limit and the 4-sheet count force it, and 2+2 is enough here.
- gr has little variety: **change**. Seeds 31337 and 501 drew identical figures (1) and (2). Widen the pool.
- Table practice prints an empty 答 box: **change**. It confuses students; hide it or label it.
- rng ポイント and rng0 解説 wording: **keep**. Both are correct. Optionally sharpen 「もう一方は，両端の y の値で決める」 to 「両端の y のうち 0 から遠い方」.
- Sheet 4 ポイント box wraps awkwardly: **keep**. It is cosmetic; optionally avoid starting the second line with 「−（前の値）」.
- No 「でもよい」 answer-form hints: **change**. a=±1 really occurs in eqa, gr and dir, so add 「y=x²（y=1x² と書かない）」.
- Graph figures not inspected closely: **change**. Labels are displaced or touch the curve, and the figures are small on paper.

Files are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3kansu2/:
- notes.md (my answers written before comparing)
- chk.py (the 30-seed checker)
- the PNG images (tab, gr, and the sheets s1–s4 with their answer views)
