I re-solved all four generators of `kiso3_k3hyohon` and found **0 wrong answers**. The problems are in layout and step design, mainly answer boxes far too small for weak students and almost no working space on sheet 2.

## 1. Summary
4 generators seen / 48 items solved by hand before seeing the key (3 seeds × 4 items × 4 generators, plus the 16 items on two sheet images) / 600 items checked by script (ratio 140, fish 140, kind 160, terms 160; seeds 1–35 or 1–40) / **0 WRONG**.

The script checked answers, every 解説 line, whole-number answers, no item equal to the 【例】, no repeated item in a block, and that each 調査 always gets the same answer. All passed. No minus signs or fractions appear anywhere. `check.cjs` ends with ✓ まちがいなし.

## 2. Problems (most serious first)

| severity | id | seed | what is wrong | how to fix |
|---|---|---|---|---|
| LAYOUT | kiso3_hyohon_terms (3) | 31337 (every seed) | 「この調査の母集団，標本，標本の大きさをそれぞれ答えなさい。」 has ONE small 答 box (about 6 characters) for three answers. The key itself needs 2 lines: 「母集団：ある店で売っている卵 600 個　標本：選んだ 60 個　標本の大きさ：60」. A weak student cannot fit it. | Print three labelled answer lines (母集団：＿＿　標本：＿＿　標本の大きさ：＿＿) instead of one 答 box, or give ≥18 mm of space with the labels printed. |
| LAYOUT / AMBIGUOUS | kiso3_hyohon_kind (2) | 31337, 14, 15 | The reason box 「選挙の出口調査は，$\anaw$ ので，…」 is about 6 characters wide, but the key wants 「全員に聞くには時間や費用がかかりすぎる」 (19 characters). The reason is free text, and the key gives one wording with no 「など」. For 湖の水質調査 (seeds 14, 15) the key wants 「湖の水すべてを調べることはできない」, which is not one of the ポイント's two reasons. The help also grows instead of fading: this fill-in is the hardest item in the block, since (3)/(4) only ask for the type. | Let the box take a short phrase from the ポイント: 「全員に聞くと $\anaw$ がかかりすぎるので」 → 時間や費用, and 「全部調べると売る花火が $\anaw$ ので」 → なくなる. Or make it a choice of the two. Add 「（同じ意味ならよい）」 to the key. Do not use 湖の水質 here. |
| LAYOUT | kiso3_hyohon_terms (1)(2) | 31338 | The 母集団 box is about 6 characters wide, but the key wants the whole phrase, e.g. 「ある工場で 1 日に作った製品 800 個」 (about 20 characters). | Use a wider box (or a line), and add 「（製品 800 個 でもよい）」 to the key. |
| LAYOUT | hoshu_kiso3_hyohon_2: ratio (3)(4), fish (3)(4) | every seed | Practice items have only a 9 mm gap and the 答 box, but they need three lines of working (比例式, $nx=…$, $x=…$). The sheet is at 100 %. | Shorten the fish questions to the ratio style (「池で 30 匹に印をつけてもどした。数日後 40 匹つかまえると，印つきが 10 匹。池の魚はおよそ何匹ですか。」). That saves about 1–2 lines per fish item; give the space to the four practice items (≥15 mm each). |
| LEVEL (step size) | kiso3_hyohon_fish (2) | 31337 | 「$x：\ana＝\ana：\ana$ より，$x=\ana$」 takes away two helps at once. The student must build the proportion and solve it with no 「□x＝□」 line and no room to work (x=1250 from 4x=5000). The ratio fill-in (2) keeps 「$\ana x=\ana$」. | Use the ratio pattern: 「$x：\ana＝\ana：\ana$ より，$\ana x=\ana$，$x=\ana$」. |
| WORDING | kiso3_hyohon_ratio | every seed | The title 「標本の割合から，全体の数をおよそで求めましょう。」 conflicts with the ポイント, where 「（全体の数）」 is the given total (600) and x is the number of black stones in the whole. 「およそで」 is unnatural; the fish title has it too. | Title: 「標本の割合から，全体の中の数をおよそ求めましょう。」. ポイント: 「…＝（全体の数）：（全体の中の数 $x$）」. |
| WORDING | kiso3_hyohon_kind (1) and practice | 7, 8, 12 (fill-in); 4 (practice) | 「クラス全員の通学時間の調査は，人数が少なく，全員を調べられるので，全数調査」 uses a reason the ポイント does not teach (it says 全数 when 「全部を調べる必要がある」). 「全員」 in the question also hints at the answer. | Replace it with a 「必要がある」 case, or drop it. |
| WORDING | kiso3_hyohon_kind | 31339 | 「国勢調査は，国民全員を調べる必要がある」: 国勢調査 covers everyone living in Japan, not only 国民. | 「日本に住んでいるすべての人を調べる必要がある」. |
| WORDING (low) | ratio / fish ポイント | every seed | Two arrangements for one idea: ratio uses 「（取り出した数）：（その中の数）＝（全体の数）：x」, fish uses 「x：（印をつけた数）＝（つかまえた数）：（その中の印の数）」. Both are correct and the fish form matches the real unit, but a weak student must learn two layouts. Parentheses are full-width in one and half-width in the other. | Optional: write fish as 30：6＝x：40 so both follow 「標本：標本の中＝全体：全体の中」. Unify the parentheses. |
| WORDING (low) | kind / terms keys | every seed | Keys list one form only: 「全数」 vs 「全数調査」, the full 母集団 phrase. | Add the accepted short forms. |

## 3. Sheets
Both sheets are 1 page in the question view (sheet 1 at 92–94 %, sheet 2 at 100 %). The answer view is 2 pages. Nothing is clipped or overlapping, and the order goes easy → hard. The ratio ポイント wraps awkwardly (「…：$x$ をつ／くる。」).

Sheet 1 has a blank band at the bottom, but its answer boxes are far too small for the expected wording (terms (3), kind (2), 母集団 boxes). Sheet 2 leaves almost no working space for four proportion problems. I would not hand either sheet out as is until the box sizes and working space are fixed. Neither sheet has a しあげ block, so there was nothing to check for scope.

## 4. What I could not check
- `show.cjs shot` ignores `--seed` for sheets (`presetDoc(p)` draws new problems each time), so the question-view and answer-view images show different problems. I checked the answer key against the questions through the dumps, not by matching one sheet image to its key image.
- I checked the sheet-2 question-view items only by solving them; their key was not visible.
- I did not dump the real `hyohon_kind` / `hyohon_terms` generators with 40 seeds. I only saw that `hyohon_kind` draws the 例's 健康診断 and 缶づめ.

## 5. Judgement

**Is each step small enough for a weak student?**
- **kind**: the content is small enough. But fill-in (2) asks for a free-text reason in a tiny box, which is harder than the practice items. Fix the box as in the table and the step is fine.
- **terms**: borderline, because it holds two skills (terms, and choosing 無作為). The 例 covers 無作為, and the 2-sheet limit leaves no room to split it. It becomes acceptable once practice (3) gets a three-slot answer frame.
- **ratio**: yes. It fades well from fill-in (1) to (2), and every answer is a whole number (x is 15–600, the divisor is 20–60). It needs working space.
- **fish**: the content is small enough, but fill-in (2) fades too fast. Use the ratio pattern.

**The author's doubts:**
1. No しあげ: **keep**. The part is 2 sheets with 4–5 steps, sheet 1 is at 92–94 %, and the real `hyohon_kind` repeats the 例's 健康診断 and 缶づめ.
2. Sheet 2 full, 9 mm space: **change**. Shorten the fish questions to the ratio style and give the practice items at least 15 mm each.
3. Terms step has two skills: **keep**. The 例 shows the 無作為 choice, and a fifth step does not fit on 2 sheets; fix the answer frame of (3) instead.
4. 2 fill-in + 2 practice per step: **keep**. The brief allows 1–2 fill-in + 2–3 practice for word problems.
5a. The 例 hints at the 無作為 selection item: **keep**. Spotting くじびき is the skill, and the options differ in context.
5b. Free-text reason in kind fill-in (2): **change**. Use a short phrase from the ポイント (or a choice), a wider box, and 「同じ意味ならよい」 in the key.
6. Shorter ratio sentences: **keep**. They are clear, but change the 「全体の数」 title wording.
7. Sample shares near 40 %: **keep**. The share of black in a bag can be anything, and the numbers stay clean.
8. 体力テスト vs 健康診断 too similar: **keep**. It is a different situation and not equal to the 例. Replace 「クラス全員の通学時間」 instead, whose reason is not in the ポイント.

Files are in /tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hv/kiso3_k3hyohon/:
- notes.md (my answers written before seeing the key)
- chk.py and chk2.py (the checking scripts)
- s1.png, s2.png, s1x.png, s2x.png, s1_7.png, s1x_7.png (sheet images)
