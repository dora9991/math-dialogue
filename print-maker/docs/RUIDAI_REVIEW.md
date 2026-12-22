# 類題の独立した解き直し（レビュー）

Read `docs/RUIDAI_TASK.md` (and `docs/OMOGI_TASK.md` §2–§4) first. Another model wrote the sets. For each id:

1. **Solve blind.** `node tools/show.cjs dump omogi_<id>_1 --unit omogi --noans`, solve every problem from that text
   only (do not open the data file, author report or author's verify script yet). Write your own independent check in
   `docs/omogi_reviews/ruidai/review_<id>.cjs` (brute force / coordinates / numeric; plain node, BigInt if needed).
   Note any ambiguous statement.
2. Compare with `src/tpl_x/x_omogi_<id>.js`. Resolve every disagreement (who is right, re-derive). Check each `e`
   for correctness.
3. **Compare with the original paper** (paths in your task message): for each 問k, (a) is the 類題 too close —
   same setting/figure with only numbers or words changed, or the same answer? If so rewrite it with a genuinely
   different setting. (b) does it train the same idea at about the same difficulty? If far off, improve it.
4. Fix directly in the data file with Edit (wrong answer → `a` and `e`; ambiguity → minimal rewording;
   TeX outside the subset; missing information). Re-verify anything you change.
5. `node tools/check.cjs --unit omogi --seeds 1` → ✓ まちがいなし, sheet ≤ 2 pages; your review script agrees.
6. `docs/omogi_reviews/ruidai/review_<id>.md`: a table `| 問 | 私の答え | ファイルの答え | 判定 | メモ |` plus short notes.
   **Never quote or summarise the original problem statements** there or anywhere in the repo.

Shell: Edit/Write for files; one plain command per Bash call (no `;` `&&` `|` `>` `$(…)`, heredocs, sed/grep,
`python3 -c`, git, tools/build.cjs, background jobs). Edit only your own ids' files.
Final message (short): per id, only the problems you changed (and why) and the check result.
