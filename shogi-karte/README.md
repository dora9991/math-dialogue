# 将棋カルテ（shogi-karte）

対局の棋譜を貼ると全部の手を解析し、**自分の指し手の傾向を何局も溜めて見る**アプリ。
画面は `public/shogi-karte/`（ビルドなし）。計算はすべて端末のブラウザの中で行い、棋譜は外に送らない。

## 使い方

1. **棋譜を追加**：将棋ウォーズやぴよ将棋などで棋譜をコピーして貼る（KIF・KI2・CSA。ファイルをまとめて選ぶのも可）
2. 自分の側を選ぶと解析が始まる。名前を一度覚えると、次からは自動で選ぶ
3. **対局**：期待勝率のグラフ、ミスの一覧、各局面の候補手3つ。盤の駒を動かすと、その変化も読む
4. **カルテ**：ミスの型、段階（序盤・中盤・終盤）ごとのロス、戦法ごとの成績、移り変わり。傾向の文章は5局から
5. **次の一手**：自分のミスが問題になる。正解すると 1→3→7→14→30→60日後、間違えると翌日にまた出る

## 判定のしかた（`js/judge.js`）

- 期待勝率 = 1 ÷ (1 + e^(−評価値/600))。1手で10ポイント以上下げたら疑問手、20ポイント以上で悪手
- 全部の局面を1回読んだあと、勝率が大きく動いた自分の手だけ3倍の時間で読み直して確かめる
- ミスの型・段階・戦法は、読み筋と駒の配置から機械的に分けた**目安**。戦法は30手目までの飛車の位置で見る

## データ

- 対局は IndexedDB、設定は localStorage（その端末だけ）。設定画面からバックアップを書き出し・読み込みできる
- iPhone の Safari は、しばらく使わないサイトのデータを消すことがある。**ホーム画面に追加**して使う

## エンジンとライセンス

- 思考エンジン：[やねうら王](https://github.com/yaneurao/YaneuraOu) の WebAssembly 版 [@mizarjp/yaneuraou.k-p](https://www.npmjs.com/package/@mizarjp/yaneuraou.k-p) 7.6.3-alpha.0（GPLv3）。評価関数は SuishoPetite
- 棋譜の読み書き：[tsshogi](https://github.com/sunfish-shogi/tsshogi) 2.3.4（MIT）。esbuild で1ファイルにまとめたもの
- GPLv3 のエンジンを組み込んでいるため、**`public/shogi-karte/` と `shogi-karte/` は GPLv3** とする（全文は `public/shogi-karte/vendor/yaneuraou/LICENSE.md`）
- エンジンには COOP / COEP ヘッダーが要る。GitHub Pages では付けられないので `sw.js` が補う（初回だけ自動で1度読み込み直す）
- 同梱元が対応ブラウザに挙げているのは Chrome と Firefox。**iPhone の Safari は実機での確認がまだ**

## 確認・公開

```bash
node --test shogi-karte/tests/*.mjs   # 棋譜の読み込み・判定・集計
python3 -m http.server 8796 --directory public   # → http://localhost:8796/shogi-karte/
bash shogi-karte/deploy-ghpages.sh    # gh-pages の shogi-karte/ だけを入れかえる（force push しない）
```

公開先：https://dora9991.github.io/math-dialogue/shogi-karte/ （上の公開をしたあと）
