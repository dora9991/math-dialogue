I re-solved all 10 generators of `kiso3_k3tenkai` and found **0 wrong answers**. The main fault is that the 【例】 problem comes back as an item in two steps, `sq` and `sqf`, in 10 of 30 seeds each, and it is on the printed sheets ③ and ⑤. A one-line fix in the source cures both.

## 1. Summary
Generators seen: 10 / instances solved by hand: 120 (2 seeds × 6 items × 10, my answers written to the note file first) / checked mechanically: 1,800 (30 seeds × 6 × 10, 8,624 equalities) / **WRONG answers: 0**

The Python check (`fractions` plus my own polynomial parser) went through every item, not just the answers:
- every `=` chain in the questions, fill-ins and 解説;
- the 「順に …」 values put back into their boxes in order;
- every かけて/たして pair table, for correct sums and products and for missing pairs;
- the greatest common factor and the form of each answer;
- the other accepted orders in the answer key;
- repeats inside a block and against the 【例】, and boxes after a sign.

No box after a minus sign ever holds a negative number. `check.cjs --unit kiso3_k3tenkai` ends with 「✓ まちがいなし」.

## 2. Problems
| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| LEVEL (item = 【例】) | kiso3_tenkai_sq | 1000, 1003, 1004, 1006, 1011, 1013, 1017, 1018, 1022, 1024, 31338 (10/30 seeds); also the printed sheet `hoshu_kiso3_tenkai_3` ⑥ | The item 「$(x-5)^{2}$」 is the same as the 【例】 「$(x-5)^{2}=x^{2}-2\times 5\times x+5^{2}=x^{2}-10x+25$」. Cause: the key is `${s}${a}`, which gives `'-15'`, but line 136 of `src/tpl_x/x_kiso3_k3tenkai.js` bans `'-5'`, so the ban never matches. (`'13'` for (x+3)² does work.) | Change the ban to `['13', '-15']` |
| LEVEL (item = 【例】) | kiso3_tenkai_sqf | same seeds; also the printed sheet `hoshu_kiso3_tenkai_5` ⑤ | The item 「$x^{2}-10x+25$」 is the same as the 【例】. Same typo, line 234. | Change the ban to `['13', '-15']` |
| LEVEL | kiso3_tenkai_dsf (and dif) | about 2/3 of seeds; printed sheet 5 ⑪⑫ | Items (5) and (6) draw a = 6…12, so 「$x^{2}-121$」 and 「$x^{2}-144$」 are common. A weak student must see that 121 = 11² and 144 = 12². The ポイント and 【例】 go no higher than 7². This matters less in `dif`, where the student only has to work out 11². | Keep a ≤ 10 in `dsf`, or add 「$121=11^{2}$，$144=12^{2}$」 to the ポイント |
| LEVEL (help does not fade evenly) | kiso3_tenkai_mul | all seeds | A negative outer factor appears only in item (6) (30/30 seeds). Both fill-ins use a positive outer factor. So the sign rule you asked me to watch is shown once in the 【例】 and practised once. | Make fill-in (2) a negative case: `$-3x(2x-5)$\n$=(-3x)\times 2x+(-3x)\times(-5)$\n$=-\ana x^{2}+\ana x$`, or make item (5) negative as well |
| SCOPE (minor) | kiso3_tenkai_fac | item (5), all seeds | Item (5) always has a negative constant (17 with a positive x-coefficient, 13 with a negative one). Neither the ポイント nor the 【例】 says 「かけて負なら 2 数の符号はちがう」; only fill-in (2) and the 解説 show it. | Add that half sentence to the ポイント |
| WORDING (near the 【例】) | kiso3_tenkai_fac | 31338 (1), 1006 (3), 1025 (4) | In 「$x^{2}+8x+12$」 the whole pair table and the answer 「$2,\ 6\to 8$」 are printed in the 【例】, whose second line is 「$x^{2}-8x+12$」→$(x-2)(x-6)$. | Also ban the constant 12 (all keys `…\|12`) |
| LAYOUT | kiso3_tenkai_fac (sheet 4) | all | Practice items need the pair table (for example 「$x^{2}+2x-35$」 has 8 pairs), but sp is 7 mm, about a 16 mm row beside the 答 box. The one-line `sqf`/`dsf` items get 15 mm. | Free room on sheet 4: put the com ポイント on one line and drop the 「かけて 12 になる組と，たした数を書く。」 lead-in from the fac 【例】; give that space to the fac practice rows |
| LAYOUT | kiso3_tenkai_sqf fill-ins | all | The one-line chain 「$x^{2}+12x+36=x^{2}+2\times 6\times x+\ana^{2}=(x+\ana)^{2}$」 is drawn in a smaller font to fit the half-width column (sheet 5 ①②). | Break it over 2–3 lines, as in the `sq` fill-ins |
| WORDING | presets 3 and 5 | – | Both sheet names end with the same text, 「平方・和と差の積」, although ③ is expansion and ⑤ is factorisation. A teacher choosing sheets by name cannot tell them apart. | Rename to ③「乗法公式 (x±a)²・(x+a)(x−a)」 and ⑤「平方・和と差の積で因数分解」 |
| WORDING (minor) | mul, com | – | Each ポイント packs a definition and a rule into two long wrapped lines (「…かっこをはずして，和や差の形にすることを「展開する」という。」). | Shorten or drop the definition sentence |
| LEVEL (minor fading point) | kiso3_tenkai_com | – | The fill-ins print the common factor (「$7\times\anaw+7\times\ana=7(\anaw)$」); only the practice items ask the student to find the largest one. | Let fill-in (1) box the common factor: `\ana\times 2x+\ana\times 5=\ana(2x+5)$` |

## 3. Sheets
- **Question view:** all 5 sheets are 1 page (`check.cjs` fill 88–97%), with nothing clipped or overlapping. Each holds 2 steps, and the items go from easy to hard.
- **しあげ:** there are no しあげ blocks (the author dropped them for space), so no しあげ scope question arises.
- **Writing space:** enough for the one-line expansions on sheets 1–3 and 5, with 15–25 mm left unused at the foot of sheets 1–3. It is tight for the fac practice items on sheet 4.
- **Answer view of sheet 4:** 3 pages, with page 1 half empty. This is only the teacher's key.
- **Teacher's view:** I would hand sheets 1, 2 and 4 out as they are. Sheets 3 and 5 should wait for the ban fix, because the default prints show (x−5)² and x²−10x+25 right under the 【例】.

## 4. What I could not check
- I looked at the answer view (`--view x`) only for sheet 4, to stay within the tool-call budget. I did not view sheets 1–3 and 5 in answer view.
- The mechanical check covered 30 seeds per generator (seeds 1000–1029). The other seeds rely on `check.cjs`.
- There are no figures in this part.

## 5. Judgement
**Is each step small enough for a weak student?**
| step | judgement |
|---|---|
| mul | Mostly. The negative outer factor deserves its own fill-in. |
| div | Yes. |
| pp | Yes. |
| fm | Yes. Item (5), with a mixed sign and a negative sum, is a small jump, but the second 【例】 covers a negative sum. |
| sq | Yes, once the duplicate is fixed. |
| dif | Yes. |
| com | Yes. Finding the largest factor could be boxed once in a fill-in. |
| fac | Borderline but acceptable. It mixes 3 sign cases in one step; add the rule for a negative constant to the ポイント and give the practice items more room. |
| sqf | Yes, once the duplicate is fixed. |
| dsf | Yes, except for 121 and 144. |

**The author's doubts:**
| doubt | verdict | why |
|---|---|---|
| Sheet 4 at 94–97% may spill onto 2 pages | keep | `check.cjs` and the image both give 1 page. The 3-page answer view is only the teacher's key. |
| `(x-\ana)(x+\ana)` in fac fill-in (2) | keep | The box holds a positive number in 30 of 30 seeds, and printing the signs is fair help in a fill-in. |
| Sheets 2 and 3 stay at 88–89% whatever `sp` is | keep | The space is fine for one-line items. The space that really needs fixing is on sheet 4 (fac). |
| (x+8)² and (x−8)² in one block | keep | They are different problems and the sign contrast is useful. The real repeat is (x−5)² = 【例】: change. |
| The fac 【例】 runs to 3 lines | keep | The pair table is the method. Dropping only the lead-in sentence would gain space. |
| pp uses x and y | keep | It is the textbook (a+b)(c+d) form, and it keeps "4 products" apart from the formula step. |

Also worth knowing: the author says they did not look at sheet 3 as an image. The duplicate is on that sheet.

Files are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3tenkai/:
- notes.md (my answers)
- chk.py (the checker)
- s1.png … s5.png (sheet images)
- s4x.png (sheet 4 answer view)
