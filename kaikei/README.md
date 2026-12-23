# 支出伺メーカー

レシートを撮ると中身を読み取り、学校の支出伺（部活動振興費・生徒会費 × 高校・中学の4様式）の Excel に書き込むアプリ。

- 画面：`public/kaikei/`（ビルドなし。公開すると `…/math-dialogue/kaikei/`）
- 読み取りの窓口：`kaikei/supabase/functions/kaikei-receipt/`（Claude Sonnet 5.6）
- 出力：内蔵の学校の様式（`public/kaikei/templates/*.xls`）に、セルの値だけを書き足す（`xls.js`）。書式・図形は元のまま
- 見本：`public/kaikei/forms/*.svg`（画面の確認用。学校の .xls の空欄シートから作る）

## 使えるようにするまで

1. Supabase の Secrets に入れる
   - `KAIKEI_PASS`：合言葉（長めに。使う人にだけ伝える）
   - `KAIKEI_ANTHROPIC_API_KEY`：Claude の鍵（無ければ `HOGOSHA_ANTHROPIC_API_KEY` → `ANTHROPIC_API_KEY` を使う）
2. 窓口をデプロイする

   ```bash
   cd kaikei
   supabase functions deploy kaikei-receipt --no-verify-jwt --project-ref xisijxspafqhspgexfty
   ```

3. `public/kaikei/` を公開先（gh-pages）に置く
4. アプリの「読み取りの接続設定」に合言葉を入れる

Claude の利用料がかかるので、Anthropic のコンソールで月の上限を決めておくと安心。

## 決まりごと（様式の記入例から）

- 金額の頭に ￥。申請日が伺日、年度は4月始まり。支出日・No.・受領欄は空欄のまま
- 生徒会費の「目」は、部活動名と中高の別
- 立替・振込は備考（摘要）に鉛筆書き（印字はチェックを入れたときだけ）
- 旅費（大会名・エントリー数で書くもの）は対象外

学校の .xls の原本は、記入例のシートに担当者名があるので、このリポジトリ（公開）には入れない。
内蔵の様式は `tools/make_templates.mjs` で、記入例の文字・作成者の情報・プリンタの設定を落として作る。

## 直すとき

- 様式が変わったら：`node kaikei/tools/make_templates.mjs 部活動.xls 生徒会.xls` で内蔵の様式を作り直し、`public/kaikei/form.js` のセル番地（`CELLS`）を直す。見本は `python3 -I kaikei/tools/make_forms.py 部活動.xls 生徒会.xls` で作り直し、座標（`LAYOUTS`）も合わせる
- 中身の組み立ての確認：`node --test kaikei/tests/*.test.mjs`
- 一覧の写真は端末に小さな控えだけ残る。読み取りに送る写真は保存しない
