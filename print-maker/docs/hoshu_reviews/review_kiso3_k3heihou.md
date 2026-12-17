# Review of kiso3_k3heihou (中3・平方根, Track K)

## 1. Summary
I looked at 10 generators. I solved 120 items by hand: all 10 generators, seeds 31337 and 31338, 6 items each, with my answers written down before I opened the keys. A script then checked 2,400 more items: 40 seeds × 10 generators, seeds 1000–1039. No answer has a wrong value. One generator has an answer-form defect: kiso3_heihou_addsub sometimes prints 「$1\sqrt{b}$」 or 「$-1\sqrt{b}$」 as the answer.

What the script checked:
- **Answers:** every practice answer (1,600) against the value of its own question.
- **Fill-in items:** 920 fill-in chains, with the key put back into the boxes; all were true.
- **解説:** 3,750 equalities and inequalities; none were false. The last line of every 解説 matches its answer.
- **Simplest form:** every radicand in the answers is squarefree, every fraction is reduced, and like terms are combined.
- **Repeats:** no repeated item in a block (× and factor order ignored), and no item equals the 【例】.
- **Boxes:** no box after a minus sign holds a negative number, and none after a plus sign either.
- **Scope:** kiso3_heihou_muldiv answers are always √c or a whole number, never a√b. In kiso3_heihou_rat every √a/√b has ab squarefree.

## 2. Problems

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| WRONG (form) | kiso3_heihou_addsub, item (5) | 31338; 1004, 1006, 1019, 1035 | The 3-term item can total ±1. Seed 31338: 「$3\sqrt{10}-6\sqrt{10}+2\sqrt{10}$」 gets 答 「$-1\sqrt{10}$」, and the 解説 ends with the same. Seeds 1004/1006/1019/1035 get 答 「$1\sqrt{5}$」, 「$1\sqrt{10}$」, 「$1\sqrt{7}$」, 「$1\sqrt{5}$」. That is 5 of the 41 blocks I saw. The answer key teaches a form a teacher would mark down. | Require a total coefficient of at least 2 (this also stops the rare negative result, which the 例 never shows). Or print √b / −√b and show that case in the 例. |
| LEVEL | kiso3_heihou_val, item (6) | all seeds (31338: 「$-\sqrt{256}$」; sheet 1 ⑫) | Item (6) always draws from −√225 … −√400, so 17², 18², 19², 20² come up. The step before (kiso3_heihou_root) stops at 15² = 225. Too hard for weak students. | Limit to 196 or 225 at most, like kiso3_heihou_root. |
| LEVEL | kiso3_heihou_simp | (6) every seed; (2) and (4) | Practice (6) draws √72, √108, √128, √147, √162, √175; practice (4) can draw √117. Fill-in (2) uses √108–√175. The only 【例】 is √20 = √(4×5). Splitting by the largest square (36, 49, 64, 81) appears only in the 解説's 【注意】, which the student does not see. | Keep big squares in fill-in (2) only. Limit practice to about √98 or less with squares 4–36, or add a second 例 such as √72 = √(36×2) = 6√2. |
| LEVEL (minor) | kiso3_heihou_addsub (6), kiso3_heihou_dist (6), kiso3_heihou_muldiv (4) | e.g. sheet 5 ⑥ 「$\sqrt{7}(\sqrt{14}-3)$」 | These need bigger squares than their 例 shows: √96, √112, √160, √175 in addsub (the 例 has √8); √98 = 7√2 and √50 in dist (the 例 has √12); √10×√40 = √400 in muldiv. | Use smaller radicands. |
| LAYOUT (minor) | sheets 1, 2, 3, 5 | default | A box under a root (「√□」) hangs below the overline. It is readable but untidy; the author already noted it. | Optional. |
| LAYOUT (minor) | kiso3_heihou_rat practice (sheet 4 ③–⑥) | default | The answer box is one line high, but answers like √14/7 are fractions that need two lines. | Give these items a taller answer box. |
| LAYOUT (cosmetic) | sheet 5, 解説 view | default | Long 解説 lines are shrunk to a very small font (③, ⑦, ⑨, ⑫). 「（項の順はちがってもよい）」 wraps inside the red answer box (⑤, ⑥). | Optional. |

Checked and found fine:
- **± or not:** kiso3_heihou_root always needs ±. kiso3_heihou_val separates √a, −√a and ±√a, and its 例 shows all three.
- **√a² / (√a)²:** both forms are correct; the "値は 0 以上" rule is stated.
- **大小:** the 例 covers the negative case, and every alternative answer form is correct.
- **ポイント and 例:** every 【ポイント】 is correct and 2 lines long. The 例 for kiso3_heihou_dist runs to 3 lines.
- **Fill-in boxes:** they lead to the practice items in small steps, and help fades.

## 3. Sheets
- All 5 sheets are 1 page in the question view, at 87–94% fill. `check.cjs` ends 「✓ まちがいなし」.
- Every sheet has 2 steps and no しあげ. There is no space left for a third step.
- **Order:** the items go from easy to harder.
- **Writing space:** enough for one-step items. kiso3_heihou_sq and kiso3_heihou_cmp have tight space but need only one step. The muldiv, simp, rat, dist and form practice items have room for 2–3 working lines.
- **解説 view:** it runs to 2 pages on sheets 2–5. The author's "answer view is 1 page" refers to the plain answer view. I took sheet 1's 解説 view but did not look at it.
- A teacher would hand these out once the addsub ±1 fix and the val range cap are made.

## 4. Not checked
- I did not read the generator source; no mismatch needed it.
- 解説 lines that contain letters (formula statements such as $x=\sqrt{15}$) could not be evaluated by script. I read them by hand for the 2 hand-solved seeds.
- Sheet images are from the default seed only.
- I did not inspect the image of sheet 1's 解説 view.

## 5. Judgement

Is each step small enough for a weak student?

| step | small enough? |
|---|---|
| root | Yes. |
| val | Yes, apart from the 225–400 range in item (6). |
| sq | Yes. There are four forms, but all are in the 例 and each is one line. |
| cmp | Yes. The negative case is the biggest jump, but 例 line 2 and fill-in (2) prepare for it. |
| muldiv | Yes. |
| simp | Borderline. The practice draws need large squares (see the table). |
| rat | Yes. |
| addsub | Yes, once the ±1 guard is added. Radicands up to 175 are a bit large. |
| dist | Yes. Item (6) is occasionally heavy (√98). |
| form | Yes, but the ポイント is dense. |

The author's doubts:

| doubt | verdict | why |
|---|---|---|
| 2 steps per sheet, no しあげ | keep | Fill is 87–94%, so nothing else fits; 12 items is a good load. |
| √□ box taller than the overline | keep | Readable; tidying it is optional. |
| Little variety per seed (small root/val pools, simp items (2) and (6) from 6 numbers) | keep for root | Repetition is fine for weak students. |
| | change for val and simp | The problem there is the size of the numbers, not the variety. |
| sq has four forms in one step | keep | All four are in the 例, and each answer is one step. |
| cmp fill-in (2) teaches the negative case at once | keep | It mirrors 例 line 2 exactly, and the boxes split it. |
| form: dense ポイント and 例 | keep | It renders in 2+2 lines, and (x−a)² is written out in fill-in (2). |
| simp 【注意】 wording | keep the wording, change the coverage | The wording is correct in every instance. But practice needs the idea, so it belongs in the 【例】 too. |
| No coefficient products (3√2×2√5) or a√b → √ | keep | The 10 steps are full; this is a candidate for a later sheet, not a defect. |
| No decimal or fraction radicands | keep | Not a basic item for weak students. |
| rat fill-in (2) 解説 hides the multiply step | keep | The dump shows the 解説 writes the step out in full (8×√2 / (√2×√2) = 8√2/2, then 8÷2 = 4). |

Files are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3heihou/:
- notes.txt
- check.py
- info2.py
- s1.png … s5.png, x1.png … x5.png
