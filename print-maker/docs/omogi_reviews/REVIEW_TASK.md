# 予選模試 — 独立した解き直し（レビュー）

You check mock exams written by another model. The spec they followed is `docs/OMOGI_TASK.md` (read §2–§4).
Working directory: `/home/user/math-dialogue/print-maker`. Your ids are given in your task message.

## Steps for each id

1. **Solve blind first.** Run `node tools/show.cjs dump omogi_<id>_1 --unit omogi --noans` and solve all 12
   problems from the printed text only — do NOT open `src/tpl_x/x_omogi_<id>.js`, the author report or the author's
   verify script before step 3. For each problem, write your own independent check in
   `docs/omogi_reviews/review_<id>.cjs` (brute force / coordinates / numeric search; plain node, BigInt if needed).
   Read each problem exactly as written: if two readings are possible, note it as AMBIGUOUS and solve both.
2. Record your answers.
3. Now open `src/tpl_x/x_omogi_<id>.js` and compare with each `a`. For each disagreement, find out who is right
   (re-derive, extend the brute force). Also read each `e` (解説): it must be correct and complete enough.
4. **Fix** what is wrong, directly in `src/tpl_x/x_omogi_<id>.js` with the Edit tool:
   - wrong answer → fix `a` and `e`;
   - ambiguous / ill-posed / not unique → rewrite `q` minimally so it has exactly one reading and one answer, and
     re-check with your script;
   - TeX outside the subset (spec §2.3), a figure needed but missing, a statement that gives the answer away →
     fix;
   - a problem that is a well-known contest problem copied with only cosmetic changes → replace it with an original
     problem of the same theme and difficulty (verify it by script).
   Keep difficulty rising from 問1 to 問12 roughly; if the order is clearly off, swap items (renumber `no`).
5. Run `node tools/check.cjs --unit omogi --seeds 1` (✓ まちがいなし, `hoshu_omogi_<id>` ≤ 2 pages) and
   `node docs/omogi_reviews/review_<id>.cjs` (all agree with the file's answers after your fixes).
6. Write `docs/omogi_reviews/review_<id>.md`:

```
# <id> review
| 問 | 私の答え | ファイルの答え | 判定 (OK / 答えを直した / 問題文を直した / 差し替え) | メモ |
…
## 難しさ（全体の印象，JJMO/JMO 予選として適切か）
## 直したこと（before → after を短く）
```

## Rules

- Other agents work on other ids at the same time; edit only your ids' files. If `check.cjs` fails because of
  someone else's file, wait a minute and retry.
- Shell (hard): Edit/Write tools for files; in Bash one plain command per call, no `;` `&&` `|` `>` `$(…)`,
  backticks, heredocs, `sed` `grep` `head` `tail` `python3 -c`, no git, no `tools/build.cjs`, no background jobs.
  You may write node scripts and run `node <file>`.
- Final message (short): per id, `問k` lines only for problems you changed (what and why), and the check result.
