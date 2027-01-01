# 将棋カルテ（shogi-karte）

対局の棋譜を貼ると全部の手を解析し、**自分の指し手の傾向を何局も溜めて見る**アプリ。
画面は `public/shogi-karte/`（ビルドなし）。計算はすべて端末のブラウザの中で行い、棋譜は外に送らない。

## 使い方

1. **棋譜を追加**：将棋ウォーズやぴよ将棋などで棋譜をコピーして貼る（KIF・KI2・CSA。ファイルをまとめて選ぶのも可）
2. 自分の側を選ぶと解析が始まる。名前を一度覚えると、次からは自動で選ぶ
3. **棋譜**：期待勝率のグラフ、ミスの一覧、各局面の候補手3つ。盤の駒を動かすと、その変化も読む
4. **カルテ**：ミスの型、段階（序盤・中盤・終盤）ごとのロス、戦法ごとの成績、移り変わり。傾向の文章は5局から
5. **問題**：正解すると 1→3→7→14→30→60日後、間違えると翌日にまた出る
   - 自分のミスから：自分が悪手を指した局面
   - 詰将棋：3・5・7・9手詰。玉方は自動で応じる。王手でない手は間違いに数えない
   - 次の一手：★（取る・成る・王手）／★★（静かな手）／★★★（浅い読みでは見えない手）。候補にない手は、その場でエンジンが読んで判定する
6. **指す**：コンピュータと対局。強さは12段階、先手・後手・振り駒。待った・投了・入玉宣言（27点法）・千日手に対応。途中で閉じても続きから指せる
   - 終わったら「保存して感想戦へ」で解析に回る。カルテは「人と／コンピュータと／すべて」で分けて見られる（はじめは「人と」）
   - 強さは、読む量と、緩い手を選ぶ度合いで変えている（`js/play.js` の `LEVELS`）。**段位との対応は測っていない**。
     段階どうしの順番は `node shogi-karte/tools/level-match.mjs <エンジンのフォルダ> 6 5 30 60` で確かめる

## 判定のしかた（`js/judge.js`）

- 期待勝率 = 1 ÷ (1 + e^(−評価値/600))。1手で10ポイント以上下げたら疑問手、20ポイント以上で悪手
- 全部の局面を1回読んだあと、勝率が大きく動いた自分の手だけ3倍の時間で読み直して確かめる
- ミスの型・段階・戦法は、読み筋と駒の配置から機械的に分けた**目安**。戦法は30手目までの飛車の位置で見る

## 問題の作り方（`tools/`）

本やサイトの問題は使わず、すべてプログラムで作っている。できたデータは `public/shogi-karte/data/`。

```bash
g++ -O3 -march=native -std=c++17 -o /tmp/tsume-gen shogi-karte/tools/tsume-gen.cpp
mkdir -p /tmp/ts /tmp/nx
/tmp/tsume-gen 7 540 1 > /tmp/ts/7                 # 手数・秒・乱数の種。7手を探す途中の5手詰も出る
node shogi-karte/tools/next-gen.mjs <@mizarjp/yaneuraou.k-p のフォルダ> 540 1 > /tmp/nx/1
node shogi-karte/tools/build-problems.mjs /tmp/ts /tmp/nx   # 検算して data/ を作り直す
```

- 詰将棋：全部の王手と全部の受け（合駒をふくむ）を読み、**ちょうどその手数で詰み、作意の手順では攻め方の手が1通り**、持ち駒が余らず、いらない駒がないものだけを残す。`build-problems.mjs` が、別の実装（tsshogi）で手順と詰め上がりを確かめ直す
- 次の一手：エンジン同士の対局から、最善手が2番手より期待勝率で15ポイント以上良い局面を拾い、1.5秒読み直して確かめる
- 問題の番号は局面から決まるので、作り直しても同じ局面の成績は残る

## データ

- 対局は IndexedDB、設定と問題の成績は localStorage（その端末だけ）。設定画面からバックアップを書き出し・読み込みできる
- iPhone の Safari は、しばらく使わないサイトのデータを消すことがある。**ホーム画面に追加**して使う

## エンジンとライセンス

- 思考エンジン：[やねうら王](https://github.com/yaneurao/YaneuraOu) の WebAssembly 版 [@mizarjp/yaneuraou.k-p](https://www.npmjs.com/package/@mizarjp/yaneuraou.k-p) 7.6.3-alpha.0（GPLv3）。評価関数は SuishoPetite
- 棋譜の読み書き：[tsshogi](https://github.com/sunfish-shogi/tsshogi) 2.3.4（MIT）。esbuild で1ファイルにまとめたもの
- GPLv3 のエンジンを組み込んでいるため、**`public/shogi-karte/` と `shogi-karte/` は GPLv3** とする（全文は `public/shogi-karte/vendor/yaneuraou/LICENSE.md`）
- エンジンには COOP / COEP ヘッダーが要る。GitHub Pages では付けられないので `sw.js` が補う（初回だけ自動で1度読み込み直す）
- 同梱元が対応ブラウザに挙げているのは Chrome と Firefox。**iPhone の Safari は実機での確認がまだ**

## 確認・公開

```bash
node --test shogi-karte/tests/*.mjs   # 棋譜の読み込み・判定・集計・問題データの検算
python3 -m http.server 8796 --directory public   # → http://localhost:8796/shogi-karte/
bash shogi-karte/deploy-ghpages.sh    # gh-pages の shogi-karte/ だけを入れかえる（force push しない）
```

公開先：https://dora9991.github.io/math-dialogue/shogi-karte/ （上の公開をしたあと）
