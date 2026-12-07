I've finished part `olym` / `seisu` (整数): 14 new generators plus the 2 unchanged samples, and 4 one-page sheets of 4 problems each. The final `check.cjs` run is clean, and a separate Python brute force re-solved 1,920 printed instances (120 seeds × 16 generators) with no mismatches.

**Files changed** (nothing else touched): `print-maker/src/tpl_x/x_olym_seisu.js` and `print-maker/src/presets/hoshu_olym_seisu.js`. The sample sheet was replaced, because it used `fact_zeros` twice.

## Generators
All are `kind: item`, `grid: 1`, `pts: 10`, `sp: 40` (the samples keep 42). None is `fixed: true`. Each one brute-forces its answer inside `gen` and checks it against the closed form used in the 解説.

| id | lv | grade | description | distinct /200 seeds |
|---|---|---|---|---|
| fact_zeros (sample) | 2 | – | trailing zeros of n! | 16 |
| ab_sum (sample) | 3 | 中3 | ab+a+b=N | 40 |
| pow_last | 2 | 中1から | last digit / last two digits of b^n (period) | 200 |
| div_sum | 2 | 中1から | number of divisors and sum of divisors | 52 |
| digit_min | 2 | 中1から | smallest number with digit sum S (or with all digits different) | 44 |
| prime_two | 2 | 中1から | 2 is the only even prime: p+q odd → pq; p+q+r even → all triples | 39 |
| rem | 3 | 中1から | 2 or 3 remainder conditions (same remainder, same shortfall, or general): smallest 3-digit one and how many | 139 |
| gcd_lcm | 3 | 中1から | two numbers from their GCD and LCM (rejects splits like 2×6) | 129 |
| coprime_frac | 3 | 中1から | how many k/N cannot be reduced, and their sum | 29 |
| mult_9_11 | 3 | 中2から | □△ digits: multiple of 99 (9 and 11 tests + parity) or of 72 (8 and 9 tests) | 194 |
| sq_diff | 3 | 中3から | x²−y²=N (factor pairs, same parity) | 80 |
| always_div | 3 | 中2から | largest number that always divides a product of consecutive integers (15 forms) | 15 |
| div_min | 4 | 中1から | smallest number (or odd number) with exactly k divisors | 18 |
| consec_sum | 4 | 中2から | number of ways to write N as a sum of consecutive positive integers | 70 |
| unit_frac | 4 | 中3から | 1/x+1/y=1/n: list the pairs, or count them | 30 |
| prime_pqr | 4 | 中3から | primes with pqr=k(p+q+r) | 17 |

That is 5 / 7 / 4 by level. By grade it is 9 中1 / 3 中2 / 4 中3: integer topics lean to 中1, and I tagged grades honestly rather than force an even third each.

## Sheets
| id | name | pages | fill |
|---|---|---|---|
| hoshu_olym_seisu_1 | 整数 ①　くり返し・あまり・位の数 | 1 | 90–96% |
| hoshu_olym_seisu_2 | 整数 ②　素因数に目をつける | 1 | 95–98% |
| hoshu_olym_seisu_3 | 整数 ③　積の形にする | 1 | 95% |
| hoshu_olym_seisu_4 | 整数 ④　素数と連続する整数 | 1 | 90–93% |

Each sheet goes easy → hard. Sheets 1, 2 and 4 use `sp: 36` so the fourth problem stays on page 1. Sheet 3 keeps the default 40/42.

## Verification
- **Checker:** the final run of `node tools/check.cjs --unit olym_seisu` ends with `結果：✓ まちがいなし`, with no warnings.
- **Brute force:** `verify.py` runs `dump` itself, parses each question, brute-forces the answer, and compares it with `a`. It also checks that every number in `a` appears in the last line of the 解説. Before the last edits: 1,920 instances, 0 mismatches. After the last edits (more k values for pqr and div_min, more n for unit_frac, more N for coprime_frac, three new always_div forms): 960 instances, 0 mismatches.
- **Reading the 解説:** I read at least 4 instances of every generator line by line, and hand-checked several (for example 543312 = 99×5488 and 68328 = 72×949). No wrong answers were found. The fixes were wording only:
  - missing spaces in `div_sum` and `always_div`;
  - a stray space in `div_min`;
  - clearer separators between the cases in `consec_sum`;
  - a clearer inequality step in the `unit_frac` count version;
  - a note that 0 is a multiple of 6 for n(n+1)(2n+1);
  - the period at the end of the 【考え方】 line in `prime_pqr`.
- **Images:** I looked at all 4 sheets in the question view and in the 解説 view. Nothing is clipped or overlapping, and no answers show in the question view.

## Not sure
- The sample `kw` strings have no grade tag: `fact_zeros` has none and `ab_sum` says 「中3」 rather than 「中3から」. I left them unchanged as instructed.
- `mult_9_11`: I tagged it 中2から because the 9 and 11 tests are explained with letters in 中2. A 中1 student who is told the tests could do it. The □ in the printed number (for example 「□522△」) looks a little smaller than △.
- **Levels:**
  - `div_min` (level 4) includes easy cases such as k=6 for odd numbers (answer 45).
  - `pow_last` with bases ending 49, 51 or 99 has period 2 and is very easy.
  - `prime_two` (level 2) is easy for strong students.
- Some 解説 run 7–8 lines, at the top of the guideline: the two-case version of `mult_9_11` and `div_min` for k=24/28/30.
- Inherently small variety: `always_div` (15 distinct), `prime_pqr` (17), `div_min` (18). Two copies of a sheet repeat one of these about 6–7% of the time. They are not marked `fixed`, since the checker's threshold is 8 distinct.
- `rem` "general" draws can partly coincide with the same-remainder pattern (for example 3→2, 4→1, 5→1). The step-by-step search 解説 still holds; it just doesn't point out the shortcut.
- In `prime_pqr`, I only picked k values that have a solution (13, 37, 53 and others have none), so there is never an answer of 「ない」.

The scratch scripts (`verify.py`, `distinct.py`, `find.py`) and the sheet images (`s1.png`…`s4.png`, plus `s1x.png`…`s4x.png` for the 解説 view) are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/olym_seisu/`.
