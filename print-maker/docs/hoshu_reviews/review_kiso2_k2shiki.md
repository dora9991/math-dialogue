# Review: kiso2_k2shiki (中2・式の計算, Track K)

I found no wrong answers in this part. The problems are in how the steps lead up to the practice items, plus a few small wording and layout points. I changed no project files. My notes and the checking script are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso2_k2shiki/`.

## 1. Summary
13 generators seen (10 steps and 3 しあげ) / 138 items solved by hand (2 seeds per step, 3 per しあげ, answers written down before I opened the keys) / 2,640 items checked by script (40 seeds per generator, 520 blocks) / **0 wrong answers**.

The script checked, for every item:
- the answer, and that every filled-in chain of equalities holds;
- every equality in the 解説;
- that the answer is fully simplified (no coefficient 1 written, no like terms left, no fraction left unreduced);
- that the boxes and the 「順に」 answers come in the same order;
- that no box right after a minus sign holds a negative;
- that no item equals the 【例】 or another item in its block.

The script found nothing in any of these (its 80 flags were all its own mistakes on `y=\frac{8x}{4}=2x`). `check.cjs` ends with 「✓ まちがいなし」.

## 2. Problems

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| SCOPE (steps too big) | kiso2_shiki_nummul | all | Fill-ins ①② always have a positive multiplier, but ⑤⑥ always have a negative one (「$-5(5n+5y)$」「$-3(n-6y)$」). The 例 for the negative case 「$-2(3a-b)=-6a+2b$」 skips the middle step, so (−)×(−) is never practised with help. | Write the 例 as `-2(3a-b)=(-2)\times 3a+(-2)\times(-b)=-6a+2b`. Make fill-in ② negative: `-3(n-6y)=(-3)\times n+(-3)\times(-6y)=\ana n+\ana y`. |
| SCOPE (steps too big) | kiso2_shiki_mulm | all | Same jump: the fill-ins are positive, ⑤⑥ are 「$(-6b)\times 4x$」「$3m\times(-3m)$」. The 例 「$2x\times(-5x)=-10x^{2}$」 has no middle step, and the ポイント says nothing about the sign. | Write the 例 as `2\times(-5)\times(x\times x)=-10x^2`. Add 「符号を先に決める」 to the ポイント, or make fill-in ② negative. |
| SCOPE | kiso2_shiki_terms | all (item ⑥) | The 例 has only one-letter terms up to degree 2. Items ④⑤ have terms like $7xy$, and item ⑥ always needs a 3次 term such as 「$a^{2}m$」 or 「$2m^{2}n$」. | Change the 例 to something like `3a^{2}b-2a+5 … 次数は 3，1，0 だから 3 次式`. |
| SCOPE | kiso2_shiki_divm | all | The 例 shows only $ab\div a$. Items ②④⑥ need $a^{2}\div a$ (「$24x^{2}\div 6x$」「$9m^{2}n\div 3m$」). Only fill-in ② shows it, and the letter of the result is already printed. | Add a second 例: `6x^{2}\div 3x=\frac{6\times x\times x}{3\times x}=2x`. |
| SCOPE (missing from the part) | like / sub | all | The real 基本 problem shiki_addsub gives 「$(-x^{2}+9x-5)-(-3x^{2}+6x-2)$」 and 「$(3a+3b)-(-9a-5b)$」. In this part no item mixes $x^{2}$ with $x$, so the idea 「文字と**次数**が同じ」 is never practised. No subtracted bracket ever starts with a negative term. | Add one $x^{2}$/$x$ item to like, e.g. `3x^{2}+2x-x^{2}+4x`, with a matching 例. Let sub ⑥ sometimes be `(…)-(-2a-3b)`. |
| SCOPE (help) | kiso2_shiki_sub | all | The fill-ins already print the changed signs (「$=9a+2b-\ana a+\ana b$」), so the student only copies numbers. The one new skill, changing every sign, is never asked in a box. | In fill-in ②, put the sign change into a box (e.g. one box for 「+5b」), or remove the printed signs. |
| WORDING | kiso2_shiki_terms | all | The ポイント says 「＋でつながれた 1 つ 1 つ」 but the expressions show minus signs. The rewrite 「$=6n^{2}+6+(-6a^{2})$」 appears only in the 解説. | 「項は，＋や−で区切られた 1 つ 1 つ（前の符号もふくむ）」, or show `3a^{2}+(-2a)+5` in the 例. |
| WORDING | kiso2_shiki_terms, shiage1 | all | Answers to 「項をすべて答えなさい」 have no 「（順不同）」 note. | Add 「（順不同）」. |
| WORDING | kiso2_shiki_eq | all (fill-in ②) | 「両辺を 4 でわって，$y=\frac{20x}{\ana}$」: the printed text gives away the box. | `両辺を \ana でわって，y=\frac{20x}{4}=\ana x`. |
| WORDING | kiso2_shiki_val | 31337 (4); about 6 in 240 | 解説 「$x-y=5-3=5-3=2$」 repeats a step, and 【考え方】 says 「かけ算を先に計算する」 when there is no multiplication. | Skip the repeated step and the note when no term has a coefficient. |
| WORDING | kiso2_shiki_like | 52 in 240 answers | Answers like 「$b+2x$」 drop the coefficient 1, but no 例 or 解説 says 「1b は b と書く」. | Add that to the 解説, or to the 例 (e.g. `…=(3-2)b=b`). |
| LAYOUT | sheet 1, terms ③④ | sheet image | The answer box (about 18 mm) is too narrow to hand-write 3–4 terms such as 「−4，2b，3y²，−2by」. | Use a wide box or a full answer line. |
| LAYOUT | sheets 3, 5 | sheet images | The frac practice items ⑨–⑫ leave about one line for working, but 通分 → かっこ → まとめる needs 2–3 lines. Sheet 3 has about 13% of the page free, sheet 5 about 23%. | Raise the writing space (`sp`) for frac practice to about 10–12 mm; give val/eq a little more too. |

## 3. Sheets
- All 5 sheets are 1 page; `check.cjs` reports fill of 77–93%.
- I looked at the question view of sheets 1, 3, 4 and 5, and the answer view of sheet 1 (2 pages).
- Nothing is clipped or overlapping. Problems are numbered ①–⑭ straight through, and the blocks go from easy to harder. The しあげ items stay within what the sheet's steps taught.
- Small points:
  - On terms ①, the second box wraps to a new line (still readable).
  - In the answer view, the worked line of the like 解説 is set in a smaller font to fit the column.
  - Every item is marked ［0点］ and the total is 0 点; the header shows 「できた数 ／14 問」 instead, which looks deliberate.
- Apart from the narrow term-list boxes and the thin writing space in the frac block, a teacher could hand these out as they are.

## 4. What I could not check
- I did not look at sheet 2 as an image, or at sheets 2–5 in the answer view, to stay within the call budget. Sheet 2 has the same structure as sheet 1.
- I could not test whether a しあげ item can repeat a step item on the same sheet across many seeds: dumping a sheet ignores `--seeds`. I saw 5 sheet instances with no repeat, and `check.cjs` raised no repeat warning.
- I did not read the generator source, since nothing mismatched.

## 5. Judgement

**Is each step small enough for a weak student?**
- **terms:** borderline. It asks for three things (the terms, the degree of each term, the degree of the expression), and the 例 lacks the multi-letter terms the items use. It is fine once the 例 is fixed.
- **like:** yes.
- **add:** yes.
- **sub:** yes in size, but the boxes don't practise the sign change.
- **nummul:** yes for positive multipliers; the negative multiplier is an unscaffolded jump.
- **frac:** the biggest step. It is held together by the multiplier always being 2 and by good fill-ins; it needs more writing space.
- **mulm:** yes for positives; same sign jump as nummul.
- **divm:** yes, once $a^{2}\div a$ is in the 例.
- **val:** yes (the 例 shows the negative case).
- **eq:** yes, because each item needs only one move.

**The author's doubts:**
1. Sheet 1 at 96%, sheet 5 at 77%: **keep.** Both stay on one page; use the free room on sheets 3 and 5 for writing space.
2. Only 2 しあげ items: **keep.** They mix the two steps and stay in scope, and the page has no room for 4.
3. 等式の変形 has two kinds in one step: **keep.** Each item uses one move and the 例 shows both. I would reword the ポイント to 「移項する。または，係数でわる。」
4. 通分 denominators are always 2&4 or 3&6: **keep.** A multiplier of 2 is the right first step for weak students; 2&3 belongs to a later step.
5. 式の値 has no "simplify first": **keep.** That is the level-2 problem shiki_subst; this step is about substitution.
6. The $a^{2}b$ term in terms ⑥ is not in the 例: **change.** It appears in every seed (and $xy$ terms in ④⑤), so the 例 must show a two-letter, degree-3 term.
7. Terms fill-in ① wraps: **keep.** It is readable.
8. Negative multiplier in 数×多項式: **change.** The real gap is bigger than the author says: the negative 例 has no middle step and no fill-in is negative (the same holds for mulm).
9. Shortened sheet titles: **keep.** They read well.
