# 数学オリンピック 予選模試（自作）— 作問タスク

You write **original** mock exams in the format of the Japan Mathematical Olympiad preliminary round
(JJMO 予選 = junior, JMO 予選 = senior). Each 回 = 12 problems, answer-only (答えだけ), 3 hours.
These go on a public site, so **never copy or closely paraphrase real JMO/JJMO problems or other famous
contest problems**. Same field balance and difficulty curve as the real exam, but your own settings and numbers.

## 1. Output files

For each 回 you are assigned (id = `jjmo1`…`jjmo5` or `jmo1`…`jmo5`):

1. `print-maker/src/tpl_x/x_omogi_<id>.js` — the problems (format in §2). Overwrite the file if it exists.
2. `print-maker/docs/omogi_reviews/author_<id>.md` — your report (format in §5).
3. Your verification scripts go in `print-maker/docs/omogi_reviews/verify_<id>.cjs` (one file per 回, plain node,
   no packages). Running `node docs/omogi_reviews/verify_<id>.cjs` from `print-maker/` must print, for each
   problem, `問k: <computed> / <answer in file> OK` and end with `ALL OK`.

## 2. Data format (exactly this shape)

```js
GK.reg({ unit: 'omogi', id: 'jjmo1', sub: 'jjmo', kw: '数学オリンピック 予選 模試 JJMO ', blocks: [{
  key: '1', sec: 1, no: '', level: 4, name: 'JJMO 予選の形　第1回', kw: '整数 場合の数 図形 代数',
  instr: '次の 12 問に答えよ。答えだけを書けばよい。（時間 3 時間）', fig: null,
  items: [
    { no: '問1', q: '…', a: '$3080$', e: '…', sp: 14, pts: 1, lv: 3 },
    /* … 問12 まで 12 個 */
  ] }] });
```

- `sub`: `'jjmo'` for JJMO ids, `'jmo'` for JMO ids. `kw` on the set: `'数学オリンピック 予選 模試 JJMO '` or `'… JMO '`.
- `name`: `JJMO 予選の形　第k回` / `JMO 予選の形　第k回` (full-width space).
- `instr` as above. `no: ''` for the block, items `no: '問1'` … `'問12'`.
- `sp` (answer space height, ≈ mm): 12–16 for short problems; the whole 回 must fit in **2 A4 pages** — keep
  `sp` small (answers only, no work shown) and the text tight. `pts: 1`. `lv`: 3 for 問1–6, 4 for 問7–12.
- Strings are JavaScript single-quoted: backslashes in TeX are doubled (`'\\frac{1}{2}'`). Line breaks in text: `\n`.

### 2.1 `q` (problem text)

- Japanese, の形 of real 予選 problems: 「…を求めよ。」「…は何通りあるか。」「…の最小値を求めよ。」
- Math only inside `$…$`. Full-width punctuation 「，」「。」 in Japanese text.
- **No figures.** Every geometry problem must be fully determined by words (give lengths, angles, how points are
  placed: 「辺 $BC$ 上に $BD:DC=2:3$ となる点 $D$ をとる」). The reader must be able to draw it uniquely.
- State conventions the real exam states: 「ただし，回転や裏返しで一致するものも区別する」, 「$0$ 以上の整数」, etc.
  Every problem must have a **unique** answer that is a single value (integer, fraction, or simple surd).
  No proofs, no "list all", no ranges.

### 2.2 `a` (answer) and `e` (解説)

- `a`: just the value in TeX: `'$3080$'`, `'$\\frac{7}{12}$'`, `'$2\\sqrt{3}$'`, `'$12$ 通り'` (unit outside `$`).
- `e`: a short but complete solution in Japanese a strong 中学生/高校生 can follow (3–8 lines, `\n` between lines).
  Start with the key idea 「【考え方】…」, then the computation, end with the answer. No hand-waving
  (「同様に」 is fine only when truly symmetric).

### 2.3 TeX — only this subset works (anything else shows as a red error)

Allowed: `\frac{a}{b}` `\sqrt{x}` `x^2` `x^{12}` `a_1` `a_{n+1}` `30^\circ` `\text{…}` `\overline{AB}`
`\times` `\div` `\cdot` `\pm` `=` `<` `>` `\leqq` `\geqq` `\neq` `\equiv` `\angle` `\triangle` `\square`
`\pi` `\cdots` `\ldots` `\sys{式1}{式2}` (連立方程式) `\,` `\ ` `\quad` `\left` `\right` (ignored) `( ) [ ]`
`\{ \}` (literal braces) `\%` Greek `\alpha \beta \gamma \theta`. Plain characters `∠ △ ≦ ≧ ≠ π …` also work.

**Not available** (do not use): `\sum` `\binom` `\lfloor` `\rfloor` `\lceil` `\mod` `\pmod` `\bmod` `\log`
`\sin` `\cos` `\vec` `\in` `\cap` `\cup` `\le`-style is OK but `\lt` `\gt` are not, `\mid`, `\{x\mid…\}`,
`\begin{…}`, `\dfrac` inside `\frac` is fine but prefer `\frac`. Workarounds:
- floor: write 「$x$ をこえない最大の整数を $[x]$ で表す」 and use `[x]`.
- mod: 「$n$ を $7$ で割った余り」 in words.
- binomial: 「$n$ 個から $k$ 個選ぶ」 in words; no `\binom`.
- sums: `$1+2+\\cdots+n$`.
- Small capital letters are upright (points `A`, `B`); lowercase letters are italic.
- `x^23` means x to the 23rd — always brace multi-char exponents `x^{23}`. `\frac12` is WRONG; write `\frac{1}{2}`.

## 3. Field balance and difficulty

- 12 problems, difficulty **rising** from 問1 to 問12. 問1–4: warm-up (a few minutes each for a strong student);
  問5–9: standard contest; 問10–12: hard (real insight, 20–30 minutes).
- Mix: about 3 整数, 3 場合の数・組合せ, 3 図形 (平面/立体), 3 代数・その他 (数列, 関数方程式, 不等式, ゲーム, 論理).
- **JJMO** (中学生): no 三角比, no 微分, no 複素数, no 数II/B. 三平方 / 相似 / 円周角 / 合同式の考え方 in words are fine.
  Numbers must be manageable by hand.
- **JMO** (高校生まで): may use 三平方, 相似, 円の性質, 方べき, メネラウス/チェバ, 整数論 (合同), 二項係数の考え方,
  漸化式, 不等式 (AM-GM), but **no calculus**. Still answer-only and computable by hand.
- Your assigned theme list (§6) gives one theme per slot. Follow it unless a theme cannot make a good original
  problem — then swap for a theme in the same field and say so in your report.

## 4. Verification (mandatory for every problem)

For each problem, `verify_<id>.cjs` must compute the answer **independently of your solution's reasoning**:
- counting / integer problems: brute force over all cases (enumerate arrangements, colourings, paths, numbers…);
- geometry: coordinates (place points with numbers, compute lengths/areas/angles numerically, compare with the exact
  value to 1e-9); for 最大/最小 search numerically on a fine grid or all integer candidates;
- algebra: substitute, or solve numerically / brute force over a range.
Use `BigInt` when numbers can overflow 2^53. Compare with the value in your `a` (parse it by hand into the script
as a number — e.g. `expected: 2*Math.sqrt(3)`).
If brute force disagrees with your answer, fix the problem or the answer until they agree. Also check
**uniqueness / well-posedness**: e.g. for a geometry problem, confirm the configuration is determined (no second
position of a point gives another answer); for 「最小の n」 confirm smaller n all fail.

## 5. Author report `author_<id>.md`

```
# <id> author report
| 問 | 分野 | テーマ | 答え | 検証の方法 | 一意性の確認 |
|---|---|---|---|---|---|
| 1 | 整数 | … | 3080 | brute force n=1..20 sum | — |
…
## Notes
- swaps of themes, anything a reviewer should look at closely
- the output of `node docs/omogi_reviews/verify_<id>.cjs` (paste it)
- output of check (see §7)
```

## 6. Themes (問1 → 問12)

- **jjmo1**: 計算の工夫, 約数の個数, 隣り合わない並べ方, 正多角形・星形の角, 各位の和, 正方形の中の三角形の面積, 通れない点のある経路, 群数列, $2^n$ の下2桁, 立方体の切断, マス目の塗り分け/最大個数, 最大最小の構成
- **jjmo2**: 部分分数, gcd/lcm, 硬貨の支払い方, 辺の比と面積比, 階乗の末尾の0, 円とおうぎ形, グループ分け, 年齢/速さの連立, 不定方程式の解の個数, 折り返しと三平方, トーナメント/勝ち数, 中国剰余型の最小数
- **jjmo3**: 循環小数の桁, 平方数になる条件, サイコロの目の和, 円周角, 碁石の並び, 台形の対角線と相似, 点から作る三角形の個数, n進法, 三角錐の体積/切断, 魔方陣/数の配置, 連続整数の和, うそつき推理（数値の答え）
- **jjmo4**: 平方の差, 倍数の個数（包除）, 地図の塗り分け, 正六角形の面積, 数字カードで作る数, 立体表面の最短経路, 階段の上り方, 食塩水, 格子点多角形の面積, 約数の和, カード操作と不変量, 転がる円の軌跡の長さ
- **jjmo5**: $x+\frac{1}{x}$, 約数が奇数個, 組合せの選び方, 二等辺三角形の連鎖, 時計算, 正方形と円の面積, 0と1の列, フィボナッチ型, 空間の対角線, 各桁の積, 握手/辺の数, 石取りの必勝
- **jmo1**: 約数条件の最小数, 対称式の値, マス目の経路, 面積比, 合同式, 望遠鏡和, 包除の並べ方, 円と接線, 不定方程式, 鳩の巣/最大個数, 不等式の最小値, 円に内接する四角形の角
- **jmo2**: 方程式の解の和, 桁と各位の和, 塗り分け, 正多角形の対角線, gcd/lcm の組の個数, $f(x)+f(1-x)$ 型, タイルの漸化式, 直角三角形の内接正方形, 平方剰余, トーナメントの勝ち数, 多項式の係数, 内心・外心
- **jmo3**: 階乗と素因数, 対称な連立方程式, サイコロの場合の数, 長方形の折り返し, n進法の桁, 部分集合の和, 絶対値の和の最小, 円周角と弦, 約数の個数が指定, マス目への書き込み条件, 周期的な漸化式, 座標での面積最大
- **jmo4**: 大きな数の計算の工夫, 素数の条件, 立方体の辺の経路, 台形の面積, lcm の和, 回文, 解と係数, 正三角形と回転, 分数の和が整数, 彩色と不変量, ガウス記号, 四面体の体積
- **jmo5**: 桁の並べ替え, 展開の係数, カードの選び方, 二等辺三角形と補助線, 下3桁の周期, 等差・等比, リーグ/トーナメント, メネラウス/チェバ, $xy+\cdots$ 型の不定方程式, ゲームの必勝の数え上げ, 整数上の関数方程式, 円と正方形に接する円の半径

Within one 回 the problems must not repeat an idea. Across 回, avoid reusing the same setting.

## 7. Check before you finish

From `print-maker/` run (one plain command per Bash call):
- `node docs/omogi_reviews/verify_<id>.cjs` → `ALL OK`
- `node tools/check.cjs --unit omogi --seeds 1` → `✓ まちがいなし`. Warnings about other ids are fine; no error
  and no `err`/TeX warning about yours. The sheet `hoshu_omogi_<id>` must be **2 pages or less** (the table
  prints pages); if it is 3, shorten text or `sp`.
- `node tools/show.cjs dump omogi_<id>_1 --unit omogi --noans` and read it once as a student: is every problem
  clear and unambiguous?

## 8. Shell rules (hard)

Use the Edit/Write tools to create files. In Bash: one plain command per call, no `;` `&&` `|` `>` `$(…)`,
backticks, heredocs, `sed` `grep` `head` `tail` `python3 -c`, no git, no `tools/build.cjs`, no background jobs.
You may write node scripts and run `node <file>`. Do not edit any file except the ones listed in §1.
