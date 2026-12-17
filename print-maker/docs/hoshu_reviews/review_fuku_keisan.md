## Review of fuku_keisan (整数・小数の計算, Track K)

### 1. Summary
I looked at all 8 generators and solved 144 instances by hand, before seeing the answers. A script then checked 1,920 more items (40 seeds × 6 items for each generator). I also checked the 48 items in the four sheet answer views by reading them. **Wrong answers: 0.** `check.cjs` ends with 「✓ まちがいなし」.

The script found no duplicate items within a block and no item equal to its 【例】. It also confirmed these, with no exceptions:
- **あまり:** the remainder is always at least 1 and smaller than わる数, the quotient is 2–9, and answers are given as 「順に 商，あまり」.
- **わり算:** every division comes out exactly, with a 2-digit quotient.
- **小数×整数・小数÷整数:** all answers have exactly 1 decimal place. There are no whole-number results and no float artefacts.
- **計算の順序:** every intermediate result is a positive whole number.
- **□ を求める:** every □ is a positive whole number.

### 2. Problems found (most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| SCOPE | fuku_keisan_idou | every seed, item (4); some (6), e.g. 31337 and the default sheet | Item (4) is always ×100 on a 1-place decimal (「$7.4\times 100$」→740). Item (6) can use a 1-digit number (「$2\div 100$」→0.02, 「$9\div 100$」→0.09). Both need 「足りない位には 0 を書く」, but only the 解説 says that. The ポイント and 【例】 (「$3.7\times 10=37$　$45\div 100=0.45$」) never show filling in a 0. | Add 「足りない位には 0 を書く。」 to the ポイント. Make one 例 a zero-fill case, e.g. 「$3.7\times 100=370$」 or 「$4\div 100=0.04$」. |
| WORDING (answer key) | fuku_keisan_tashi | 5001 (4), 5023 (6), 5031 (6), 5036 (6) | Items where both numbers have 2 decimal places can give a result ending in 0. 「$6.86+4.84$」 has the key 「11.7」, and 「$4.08-3.18$」 has 「0.9」. The 解説 writes 「$6.86+4.84=11.7$」 without saying that the last 0 of 11.70 is dropped. The ポイント's 「右に 0 をつけて」 leads students to write 11.70. This hit 4 of 160 such items, about 10% of sheets. | Either add `z.res % 10 !== 0` to the guard, or write 「$=11.70=11.7$（最後の 0 は消す）」 in the 解説 and 「（11.70 でもよい）」 in the key. |
| WORDING | fuku_keisan_amari | all | The ポイント says 「わられる数をこえない九九の答えをさがし」. It does not say which times table (わる数のだん), or that it must be the largest one. For 23÷4 a student could take 4×3=12. The 解説 does say 「7 のだんで 25 をこえない一番大きい答え」. | 「わる数のだんの九九で，わられる数をこえない一番大きい答えをさがし，…」 |
| WORDING | fuku_keisan_wari | all | 「わる数の 10 倍，20 倍，…」の大きい部分 does not say which multiple to take. A smaller split still gives the right answer, but the second division gets harder. | Add 「わられる数をこえない一番大きいもの」. |
| LAYOUT | hoshu_fuku_keisan_2 | – | The title wraps onto two lines: 「整数と小数の計算 ②　わり算・」／「小数の加減」. The author believed the titles had been shortened so they no longer wrap. Also, 「加減」 is a word none of the steps use. | Keep it to about 8 characters after ② (e.g. 「わり算と小数の計算」 is at the limit), or accept two lines. |
| LAYOUT | fuku_keisan_kake fill-in (2), fuku_keisan_tashi fill-ins | kake 31338; default sheets | The kake (2) line is shrunk to fit, so its font is visibly smaller than (1). Its last box is about 7 mm wide but must hold 4 digits (「1131」, up to 1911). The tashi result boxes must hold 「12.19」 or 「10.72」. | Use `\anaw` for the result box, or shorten the line. |
| WORDING | fuku_keisan_gyaku practice items | all | 「$\square+7=15$　　$\square=$」 is followed by a separate 答 box, so there are two places to write the answer. | Drop the trailing 「$\square=$」, or say that the work goes there. |
| WORDING | fuku_keisan_idou | all | The ポイント contains a display fraction 「10 でわる（$\frac{1}{10}$ にする）」. It makes the yellow box 3 lines tall and brings fraction notation into a decimals step. | Drop the parenthesis. |
| minor variety | junjo / shosu / wari | default sheets | 「$(2+2)\div 2$」 is trivial. 「$10.2\div 6$」 and 「$10.2\div 2$」 appear in the same block, and so do 72÷4 and 72÷6. These are not duplicates. | Optional: add a guard against the same first number, or against a+a in the G form. |

### 3. Sheets
- **Pages and fill:** all 4 sheets are one page, at 79–89% fill. The space left over is only at the bottom.
- **Order:** the steps come in the right teaching order: あまり → かけ算, わり算 → 小数±, 小数点移動 → 小数×÷整数, 順序 → 逆算. Each ポイント box reads well.
- **Writing space:**
  - Practice items have 11–18 mm, enough for one worked line.
  - The 2×2 multiplications are tight if a student does a 筆算 instead.
  - The answer views run to 2 pages, which is normal with 解説.
- **Points:** the sheets show 「0点」 per item, which is normal for `kind:'hoshu'` (the sample fuku_bunsu sheets are the same). They are scored by 「できた数／12問」.
- **Verdict:** a teacher would hand these out as they are, after the sheet-2 title and the idou zero-fill fix.

### 4. What I could not check
- `show.cjs shot <sheet>` draws new problems on every call, so a sheet's question view and answer view show different instances. I solved the question-view items in my head but could not compare them with a key. I compared the 48 answer-view items with their 解説 instead.
- Box widths are estimated from image pixels, not from a printed page.
- The mechanical check covered 43 seeds per generator. I read the generator source after solving, and the number ranges it draws from match what I saw.
- This part has no figures.

### 5. Judgement
**Is each step small enough for a weak student?**
- **amari:** Yes. The fill-ins hand over the 九九 product (「$7\times\ana=21$」), and the practice items then ask the student to find it, which is a small jump. It could be 「$7\times\ana=\ana$」 in one fill-in.
- **kake:** Borderline. This is the biggest step in the part: 2×1 and 2×2 are merged, and the 2×2 items go up to 49×39, with things like 39×9=351 done in the head inside the split. I suggest capping the 2×2 multiplicand at about 29, or splitting the step.
- **wari:** Yes. Both fill-ins build the split clearly.
- **tashi:** Yes, apart from the trailing-zero answers.
- **idou:** Yes once the zero-fill rule is in the ポイント and 例. At the moment items (4) and (6) need a rule the student has not been shown.
- **shosu:** Yes. × and ÷ each have their own 例 and fill-in. The ÷ items rely on 3-digit ÷ 1-digit, which sheet 2 teaches first.
- **junjo:** Yes.
- **gyaku:** Yes.

**The author's doubts:**
1. **Sheet 3 title 「…小数点の移動など」:** Keep. I viewed it and it fits on one line. Sheet 2 is the one that wraps.
2. **Fill at 79–80%:** Keep. The white space is only at the bottom, and every item has room to write.
3. **wari split wording:** Keep the method, but add 「こえない一番大きい」 to the ポイント. Any split gives the right answer, so this only makes it clearer.
4. **No separate 九九 drill:** Keep. The あまり step already practises the times tables backwards.
5. **gyaku uses only □ first:** Keep. Forms like a−□ or a÷□ would contradict the ポイント's 「逆の計算でもどす」 rule.
6. **The ÷ rule in shosu:** Keep. The author's description is wrong, though: the code draws dividends of at least 2.2 and quotients of 1.1–9.9 that never end in 0, so 「0.6÷3=0.2」 cannot occur.
7. **tashi fill-ins expect 4.60 / 7.30:** Keep the padded box, since padding is the point of the step. But fix the practice answers that end in 0 (the tashi row in the table).
8. **Merging steps (9 skills in 8):** Keep the shosu merge. For kake, keep it only with smaller 2×2 numbers.
9. **amari 例 wording:** Keep. It renders on one line and reads naturally.

My answers and the check scripts are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/fuku_keisan/` (`notes.md`, `chk.py`, `stats.py`).
