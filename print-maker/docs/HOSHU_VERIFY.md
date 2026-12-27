# Review brief: 補習プリント — independently re-solve ONE part

(Instructions for an AI agent. 補習プリントの 1 つの部分を、作った人とは別の目で解き直して確かめるときの指示書。)

You are a veteran Japanese junior-high mathematics teacher reviewing worksheets that another author wrote. They will be handed
to real students, so assume there ARE mistakes and look for them. You did not write these problems: solve each one from the
question text (and figure) alone, then compare.

## Rules
- **Do not modify any project file.** Report only. No git. Do not run `tools/build.cjs`.
- Work in `print-maker/`. Always pass `--unit <unit>_<part>` to the tools (other parts are being edited at the same time).
- Shell rules (a permission prompt that nobody answers will block you): write scripts with the Write tool into your scratch
  dir, then run plain commands such as `node tools/show.cjs …` or `python3 <scratch>/x.py`. No `$`, no backslashes, no
  backticks, no heredocs, no pipes into interpreters, no `sed -i`.
- Do not use the author's scratch files (`…/hw/…`). Do not read the generator source before you have solved the instances
  (afterwards you may read it to locate the cause of a mismatch).

## Steps
1. `node tools/show.cjs list --unit <unit>_<part>` and `node tools/show.cjs presets --unit <unit>_<part>`.
2. For EVERY generator of the part:
   - `node tools/show.cjs dump <id> --unit <unit>_<part> --seeds 3 --seed 31337 --noans`
     (step blocks of track K have 6 items each: 2 seeds are enough). If it prints 〔図あり〕, look at the figure:
     `node tools/show.cjs shot <id> --unit <unit>_<part> --seed <seed> --out <scratch>/<id>.png`
   - Solve every printed item yourself (Python `fractions` / brute force / coordinates are welcome). Write your answers into a
     note file in your scratch dir BEFORE looking at the answers.
   - Dump again without `--noans`, compare with `a`, and read the 解説 `e` line by line: is each line true for THIS instance,
     in a sensible order, and does the last line reach `a`? On a mismatch, re-derive to decide who is wrong.
   - For generators with a figure also look at the answer view once: add `--view x` to the shot command.
3. Where a problem can be parsed mechanically, check 30+ more instances with a script (dump with `--seeds 30`), and say how
   many you checked per generator.
4. Look at every sheet: `node tools/show.cjs shot <sheet id> --unit <unit>_<part> --out <scratch>/s1.png`, and each once with
   `--view x`. One page? Nothing clipped or overlapping? Would a teacher hand it out as is?

## What to judge
- (a) **Correct**: the answer, and every line of the 解説.
- (b) **Well-posed**: exactly one answer; no second reading; the figure agrees with the text (lengths, angles, labels, which
  part is shaded); nothing in the question view gives the answer away.
- (c) **Wording**: natural Japanese a teacher would print; units; no reference to other questions by number.
- (d) **Level and scope** for the track:
  - Track N (`nzukei`, 中学入試の図形): 円周率 3.14 in question and answer; the 解説 is written the 算数 way (no equations in x,
    no √, no 相似 jargon beyond 「形が同じ」「辺の比」) and, where π is involved, ends with the 「（円周率を π とすると …）」 note.
    Levels 2 標準 / 3 応用 / 4 難関: is the level right?
  - Track O (`olym`): an original olympiad-style problem with a numeric answer; solvable with the knowledge named in `kw`
    (中1から／中2から／中3から); the 解説 really proves the answer (no gaps, no "明らかに").
  - Track K (`kiso1–3`, `fuku`; step sheets for weak students): is the 【ポイント】 correct and short enough for a weak
    student? Does the 【例】 show exactly what the point says? Do the fill-in items (boxes) lead to the practice items in
    small steps? Is the answer of a fill-in item (「順に …」) in the same order as its boxes? Nothing beyond the step's scope
    (no fractions/negatives where the step has not taught them)?
- (e) Sheets: the order of problems, 1 page, the amount of writing space.

## Report (English, concise, facts only)
1. One line: generators seen / instances solved by hand / instances checked mechanically / **number of WRONG answers**.
2. A table of real problems only, most serious first:
   `severity (WRONG / AMBIGUOUS / FIGURE / SCOPE / LEVEL / WORDING / LAYOUT) | id | seed | what is wrong (quote the Japanese) | how to fix`
3. One short paragraph about the sheets.
4. What you could not check, and why.
