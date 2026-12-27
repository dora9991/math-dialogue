I finished all of Track O 論理・ゲーム: 16 generators and 4 one-page sheets. The last `check.cjs --seeds 60` run is clean with no warnings. Every generator was also re-solved independently in Python over 30 seeds: 480 instances, 0 wrong answers.

**Files:**
- `/home/user/math-dialogue/print-maker/src/tpl_x/x_olym_ronri.js`
- `/home/user/math-dialogue/print-maker/src/presets/hoshu_olym_ronri.js`

Nothing else in the project was touched.

### Generators
All are `kind` item, `pts: 10`, `grid: 1`, and none is `fixed`.

| id | level | grade | description |
|---|---|---|---|
| olym_ronri_liar | 2 | 中1 | 正直者とうそつき: either a 3–4 person chain of statements, or 4 people with one 当たりくじ where exactly one lies (or tells the truth). Checked by trying every assignment. |
| olym_ronri_balance | 2 | 中1 | Fake coin on a balance: fewest weighings for N coins, or the most coins findable in k weighings. Checked against a search over every way to split. |
| olym_ronri_nim | 2 | 中1 | Take 1..m stones, normal or misère; the winning first move. Checked with a win/lose table. |
| olym_ronri_nim_table | 4 | 中1 | Take amounts from a set such as {1,4} or {1,3,6}: the winning first move, or how many losing starts. Win/lose table plus the repeat period. |
| olym_ronri_invariant | 3 | 中1 | Blackboard: write a+b+k (find the final number) or write the difference (偶数 or 奇数). Simulated, and the parity case searched exhaustively. |
| olym_ronri_chameleon | 4 | 中1 | Chameleon colours: which single colour is reachable. Search over all states, cross-checked with the 3でわったあまり rule. |
| olym_ronri_inv_prod | 3 | 中3 | Write ab+a+b or ab−a−b+2 (integers or 1/k). Invariant product after 因数分解; every merge order tried for up to 5 numbers. |
| olym_ronri_order | 2 | 中1 | 5 runners and 4 conditions. All 120 orders checked, so the answer is unique. |
| olym_ronri_tile | 2 | 中1 | Tilings of a 2×n strip: dominoes, dominoes plus 2×2 squares, or a fixed vertical domino in one column. Backtracking count. |
| olym_ronri_checker | 3 | 中1 | Most dominoes on a board with hatched cells (市松模様 argument). Maximum matching; the answer figure draws the dominoes in red. |
| olym_ronri_weekday | 2 | 中1 | Day of a date, months whose day d falls on a weekday, two people meeting on a Monday, weekday of the k-th meeting. Day-by-day walk. |
| olym_ronri_switch | 3 | 中1 | Light switches: how many lights on, sum of their numbers, or how many pressed exactly 3 times. Simulated. |
| olym_ronri_water | 4 | 中1 | Water jugs (fewest steps) or the boat crossing. Shortest-path search compared with the strategies in the 解説. |
| olym_ronri_league | 3 | 中2 | Round robin: number of draws (連立方程式), the last team's points, or its wins when only the others' losses are given. Built from a simulated tournament. |
| olym_ronri_cards | 4 | 中2 | 4 cards from their 6 pair sums. Every 4-number set tried; the 解説 splits on whether b+c is the 3rd or 4th sum. |
| olym_ronri_handshake | 3 | 中3 | Handshakes, diagonals, home-and-away games, pairs of people: build and factor a 2次方程式. Checked by searching n. |

Levels split 6 / 6 / 4 across levels 2 / 3 / 4.

### Sheets (last check run)
| id | name | pages | fill |
|---|---|---|---|
| hoshu_olym_ronri_1 | 論理・ゲーム ①　条件から決める (liar, order, handshake, cards) | 1p (with answers 1p) | 93–98% |
| hoshu_olym_ronri_2 | 論理・ゲーム ②　必勝法と最少の回数 (balance, nim, water, nim_table) | 1p (1p) | 92–97% |
| hoshu_olym_ronri_3 | 論理・ゲーム ③　規則を見つけて数える (weekday, tile, switch, league) | 1p (1p) | 90–95% |
| hoshu_olym_ronri_4 | 論理・ゲーム ④　変わらないものに目をつける (invariant, checker, inv_prod, chameleon) | 1p (1p) | 93–95% |

Each sheet runs easy to hard.

Last lines of `node tools/check.cjs --unit olym_ronri --seeds 60`:
```
   hoshu_olym_ronri_1         1p（解答つき 1p）  4問  最後のページ 93〜98%
   hoshu_olym_ronri_2         1p（解答つき 1p）  4問  最後のページ 92〜97%
   hoshu_olym_ronri_3         1p（解答つき 1p）  4問  最後のページ 90〜95%
   hoshu_olym_ronri_4         1p（解答つき 1p）  4問  最後のページ 93〜95%
結果：✓ まちがいなし
```

### How it was verified
- **Answers:** the Python script reads only the printed question (and the figure for tile and checker) and solves it its own way. 480 instances, 0 wrong answers. For checker it also confirms the red dominoes in the answer figure are a valid placement of exactly that many.
- **解説 arithmetic:** every `=` chain inside `$…$` was recomputed, including 「÷ … あまり」. 608 chains, 0 errors.
- **解説 format:** each starts with 【考え方】 followed by 3–7 lines, `$` signs balance, and the answer appears in the last line. 0 problems after the fixes below.
- **Reading:** I read all 解説 lines of 4 seeds of every generator, plus the extra printouts for league, balance and liar.
- **Sheet images:** I looked at all 4 sheets in both question and answer view, plus the checker answer figure.

### Problems found and fixed
No answer was ever wrong. The text and layout issues I fixed were:
- Sheets 3 and 4 spilled onto 2 pages (6–7 out of 10 draws). I shortened the question texts, shrank the figures, and set `sp` to 26–28.
- balance used 枚 for 玉; it now uses 個.
- chameleon wrote the colours in an odd order (黄と赤).
- invariant had a stray space before が, and the who-holds-the-ticket 解説 had one before だれもいない.
- The switch 解説 skipped the case m=1.
- When everyone was a liar (or everyone honest), the liar 解説's last line didn't name the people.
- league 'wins' was a one-step subtraction. It now gives the other teams' losses, so it takes two steps.

### Not sure
- **Grade spread is 12 / 2 / 2** (中1 / 中2 / 中3) instead of about a third each. I labelled each one with the earliest grade that can really do it rather than inflate it.
- **Writing space is 26–28 mm**, well under the 36–48 guideline (baai used 30–36), because the statements are long. That is tight for cards, water and nim_table.
- **The water-jug 解説's minimality step is informal.** The line 「両方をいっぱいにする…回数はへらない」 asserts that no shorter sequence exists rather than proving it; the search inside `gen` does confirm the number.
- **Some answers can be guessed:** invariant 'diff' is 偶数 or 奇数 (50%), and chameleon is one of 3 colours.
- **liar can produce all-liar or all-honest answers**, which print as 「正直者：いない」.
- **Figures are small:** checker at maxPx 130 is under the 150–200 guideline, and the 2×n tile strip is thin.
- **Some generators repeat more often:**
  - tile: 19 distinct questions in 30.
  - handshake: 21 in 30.
  - checker: the text varies only in board size; the hatched cells in the figure are what change.
- **The weekday 'meet' variant can be very easy** when the two intervals are small, such as 2 and 5 days.
- **`show.cjs presets` prints 0 点** for every item. baai shows the same; the 10 points are set on the generators.

Scratch files are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/olym_ronri/`: `dump.cjs`, `inst.json`, `solve.py`, `arith.py`, and the sheet images `s1.png`–`s4.png` and `s1x.png`–`s4x.png`.
