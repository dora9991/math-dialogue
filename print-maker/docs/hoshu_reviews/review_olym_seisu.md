**Report: olym_seisu (整数), Track O**

**1.** 16 generators seen. 48 instances solved by hand (3 seeds each). 640 instances checked mechanically (40 seeds each), with a further 213 99-multiple instances for explanation-step consistency. **WRONG answers: 0.** The mechanical parser also covered every `always_div` form and every 99/72 variant.

**2. Problems found.** No generator has a wrong answer, an ambiguous question or a wrong 解説 line. What I found is minor:

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WORDING | olym_seisu_always_div | 31337 (`n(n+1)(2n+1)`), 5014 (`(n-1)n²(n+1)`) | The list title says 「連続する整数の積」, but some forms are not a product of consecutive integers. The question text itself is fine. | Rename it 「いつもわり切る最大の数」. |
| WORDING | olym_seisu_consec_sum | 31338 | The 解説 writes `12+13+\cdots+15` for the four terms 12+13+14+15. An ellipsis for 4 terms reads oddly. | Write out the terms when k ≤ 5. |
| LEVEL/rigor (minor) | olym_seisu_div_min | all | 「大きい指数に小さい素数をあてたものが最も小さい」 is stated without a reason. It is the key step, so a student could ask why. | Add one line: swapping to put the larger exponent on the smaller prime makes the number smaller. |
| WORDING (minor) | olym_seisu_coprime_frac | 31337 | 「88 と 1 以外の公約数をもたない」 is ambiguous. It can be read as "no common divisor other than 88 and 1". | Write 「88 との公約数が 1 だけ」. |
| LAYOUT (minor) | hoshu_olym_seisu_3, answer view (`--view x`) | – | The 解説 view runs to 2 pages, with item ④ alone on page 2. The question view is 1 page. | Probably acceptable for an answer sheet. Otherwise shorten the 解説 or use a smaller font in the answer view. |

Checks that came out clean:
- 99-multiple 解説: the sum of the 9-test candidates (0/9/18 gives 3 values, otherwise 2) and the difference of the 11-test candidates (single value when the difference is 0) match the printed text on all 213 instances.
- Cases such as `(n-2)n(n+2)` (answer 3), `n(n+2)(n+4)` (48) and `(n-1)n²(n+1)` (12) are correct and the proofs are sound.

**3. Sheets.** All four are 1 page in the question view, with nothing clipped or overlapping. The answers are not visible and the answer boxes sit at the right. Each sheet goes from easy to hard and a teacher could hand it out as is. Each problem has a lot of working space, and the bottom of the page is empty on all four. I looked at the `--view x` of sheet 3 only, as brief step 4 asks for one. It shows correct answers, in the form 「(a, b) = (1, 21), (3, 10)」. No generator in this part has a figure, so I did not run `shot --view x` per generator.

**4. Not checked.** I did not check the claimed 中1/中2/中3 grade tags (`kw`) in detail. I did not open the answer views of sheets 1, 2 and 4. In `prime_pqr` I assume no larger r than 6000 exists. That is fine, because the 解説 proves r equals k. For k=47 and k=7 I confirmed the search range.

**5. The author's doubts**
- **Sample `kw` tags missing or 「中3」 without 「から」:** keep. They are unchanged samples and the author followed instructions.
- **`mult_9_11` as 中2から:** keep. The 9 and 11 tests with letters are a 中2 topic. I saw no □/△ size problem in the printed question on sheet 1.
- **`div_min` easy cases (k=6 odd → 45):** keep. The sheet places it as the 入試 ④ item, and k=12/16/15 are properly hard. Optionally restrict odd-number draws to k≥8.
- **`pow_last` with bases ending 49, 51 or 99 (period 2):** keep. They are easy but correct, and 1 of 3 seeds I saw is such a case. Optionally avoid them in the last-two-digit variant.
- **`prime_two` is easy at level 2:** keep. The level is right for this topic.
- **Long 解説 (7–8 lines):** keep. They read fine and the steps are all needed.
- **Low variety (`always_div` 15, `prime_pqr` 17, `div_min` 18):** keep. The numbers are small but acceptable. Not marking them `fixed` is fine.
- **`rem` general draws coinciding with the same-remainder pattern:** keep. The search 解説 is still correct, as I verified for 31337 and 31339.
- **`prime_pqr` k values with a solution only:** keep. This gives a clean "find all" question. It also gives a unique answer.
