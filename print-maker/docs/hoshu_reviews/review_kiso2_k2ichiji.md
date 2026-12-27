## kiso2_k2ichiji review (Track K, 中2・一次関数): 0 wrong answers

**1. Summary:** 10 generators seen. 138 items solved by hand before looking at the answers (12 per step generator, 9 for the graph step, plus the items on sheets 4 and 5). 1,754 items checked by script over 32 seeds per generator (`word` 128; `val`, `inv`, `rate`, `coef`, `sl`, `pt1`, `pt2`, `cross` 192 each; `gread` 90 lines read from the figure data). **WRONG answers: 0.** The script also confirmed: every answer is a whole number, no box after a minus sign ever holds a negative, and no item equals the 【例】.

**2. Problems**

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| DUPLICATE (breaks the "no two items of one block alike" rule) | `pt1`, `cross`, `inv`, `rate`, `coef`, (`word`) | pt1 31357 (2)=(3) 「傾き 4，点 (4, 19)」; cross 31362 (2)=(3) 「y=3x+4 と y=x+8」; inv 31352 (1)=(3); rate 31350 (2)=(3); coef 31352 (1)=(3) and 31364 (2)=(3); word 31344 (1)/(4) both give y=4x+11 (spring and plant) | A practice item repeats a fill-in item: 6 of 256 blocks (`word` is a different story, same equation). Cause: `uniq` compares `it.q`, and a fill-in's text always differs from the practice wording. | Compare the item's numbers instead (e.g. a `k: 'a,b,x'` key per item). |
| LAYOUT | sheets 1–4 | – | Titles wrap onto 2 lines; sheet 1 breaks inside 「y / の値」, sheet 4 inside 「グラフ・1 / 点から式」. The author's report says the titles "stay on one line". | Shorten to the length of sheet 5's title, or allow a break only at 「・」. |
| LAYOUT | `sl`, `coef`, `inv`, `pt1`, `pt2`, `cross` | sheets 2, 3, 4, 5 | The `sl` practice answer 「傾き −3，切片 8，右下がり」 must fit a box about 2 cm wide. `inv`, `pt1`, `pt2` and `cross` practice items need 2–4 lines of working but get about one row, while 7–20% of each page is empty. | Wider answer boxes for `sl`/`coef`; give the extra space to work rows, not to more items. |
| WORDING | `sl` | all | The instruction says 「右上がりか右下がりかも答えます」, but fill-ins (1)(2) have no box for it and the practice text 「…の傾きと切片」 leaves it out. | Add a 右上がり／右下がり box to the fill-ins and 「…の傾きと切片，右上がりか右下がりか」 to the practice items. |
| WORDING | `inv` | all | ポイント 「b を右にうつして ax=（数）の形にし」: after putting in y (11=2x+3), b is already on the right. A weak student cannot follow this. | 「左右を入れかえて，b を移項して ax=（数）にし，a でわる」, and show 2x+3=11 in the 例. |
| WORDING | `word` | all | ポイント 「a は 1 ふえるごとにふえる量」 does not say what increases. | 「a は x が 1 ふえるごとに y がふえる量」 |
| FIGURE (low) | `gread` | all | There is no 「O」 at the origin, though textbooks always print it. The code comment says 「O は左下」 but no O is drawn. Not needed to get the answer. | Put O in whichever corner next to the origin is free (the x tick −1 is already left out). |
| SCOPE / help gap (low) | `cross`, `pt1` | all | cross practice (6) always needs moving a negative constant, e.g. 2x+x=4−(−2), and 例 2 skips the line 「2x+1=−x+7」. pt1 practice (6) always has b<0 (e.g. 「y=5x−4」), but the 例 has only positive b. | Give cross 例 2 a negative constant and write its first line; let pt1 例 2 end with a negative b. |
| WORDING (low) | `word` | e.g. 31338 | 「おもりをつるさないとき 14 cm のばねに，おもりを 1 g つるすごとに 3 cm ずつのびる」: 3 cm per gram is unrealistic and the sentence has no subject. | 「…14 cm のばねがある。おもりを 1 個つるすごとに 3 cm ずつのびる」 |
| LEVEL / variety (low) | `gread` | 31338 = 31339 for (1)(2); 1 = 31337 | Small pool: (1) has 3 equations, (2) and (3) have 4 each; 20 different blocks in 30 seeds. | Widen to slopes ±1…±3 and intercepts ±1…±3. |
| WORDING (low) | `rate` | all | The 例 leaves out the x increase (3−1=2) that the fill-in asks for. | 「8−2=6，3−1=2，6÷2=3」 |

**Graph figures:** I checked 15 images: 3 seeds of `gread` plus sheet 4 in both views. In each one the line passes through the marked dots (0, b) and (1, a+b), and its ends match the equation on the frame edge. The script found the same for all 90 figures. Tick labels sometimes move to the other side of an axis, and the x label −1 is left out each time, but no label touches the line or a dot.

**Practice items without 「〜を求めなさい」:** clear. Each block's instruction line sits directly above, and the two fill-ins show the task. The only exception is the `sl` 右上がり／右下がり issue in the table.

**3. Sheets.** All 5 sheets fit on 1 page; fill is 78–93%. `check.cjs` ends with 「✓ まちがいなし」. Only sheet 4's answer view runs to 2 pages, which is fine for a teacher's key. Nothing is clipped or overlapping, and the order is sensible: from writing the equation, through rate of change and graphs, to intersections. A teacher could hand them out after three fixes: the title wraps, wider `sl` answer boxes, and more working room on sheets 2, 4 and 5 (`inv`, `pt1`, `pt2`, `cross`).

**4. Not checked.**
- The answer view of sheets 1, 2, 3 and 5 (budget). Their answers were checked through the dumps instead.
- The full 解説 was read only for 2–3 seeds per generator. In the 32-seed runs the script compared final answers, not each 解説 line.
- For the 90 scripted `gread` figures, the dump cuts the figure data short, so only the line was checked. Dots and tick labels were checked by eye in 15 images.
- Without a seed, `shot` seems to pick one at random: the two shots of sheet 4 showed different items.

**5. Judgement**
- **Steps:**
  - Small enough for a weak student: `word`, `val`, `inv`, `rate`, `coef`, `sl`, `gread`, `pt1`.
  - `pt2` is the largest step (slope, then b, with (negative)−(negative) in practice items (5)(6), 56 of 64). It works because the fill-ins carry the student, but it is at the limit.
  - `cross` is fine apart from item (6) (see table).
  - Across `rate`, `coef`, `pt1`, `pt2` and `cross`, the fill-ins are always the positive case and the negative case appears only in the last 2 practice items, with the 例 as the only model. Making fill-in (2) the negative case would fade help more evenly.
- **Author's doubts:**
  - No しあげ: **keep.** The pages are already 78–93% full.
  - Graph step with 3 items: **keep.** Three figures fill one row.
  - `word` step with 4 items: **keep.**
  - Short practice items: **keep**, except `sl` (**change**, see table).
  - Titles "on one line": **change.** Four of five still wrap, two in the middle of a phrase.
  - Tick labels on alternating sides and one dropped x label: **keep**, they stay readable. No O: **change** (low), since it is the textbook convention and it fits in a free corner.
  - Fill of sheets 1 and 3 below the aim: **keep** the fill, but use the spare space for writing room.
  - Whole-number intersections: **keep.**
  - `sl` 解説 「y=−4x+(−8) と考える」 not in the 例: **keep.** It helps; optionally show it in 例 2 as well.
  - "Repeats across seeds are fine within a sheet": **change.** Items repeat inside a block (fill-in vs practice) because `uniq` compares the question text.

Files are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso2_k2ichiji/:
- notes.md
- check.py
- gread.py
