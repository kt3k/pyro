# Pyro

隣り合う架空の元素を2つずつ合成し、お題を満たせばクリアになるスマホ向けパズルの試作。

- 同じ形は足し算、違う形は引き算して残りの形になる。違う形で同じ数字なら両方消える
- 合成して下が空くと、上の元素が落ちる
- 海には、動かず合成もできない岩がある
- 地図の一本道でステージを選ぶ。クリアすると次が開く
- ステージは番号から自動生成され、必ず解ける

TypeScript と Vite、UI は [@kt3k/cell](https://jsr.io/@kt3k/cell) で作っている。Node.js 22.18 以上が必要。

```sh
npm install
npm run dev     # 手元で動かす
                # URL に ?debug を付けると、全部の世界と問題が開く（保存データには触らない）。
                # 左端の🛠から、入場演出、手詰まり、クリアなど、好きな状態へ飛べる
npm test        # ルールと問題生成のテスト
npm run build   # 型検査をして dist/ に書き出す
```

`main` に push すると、GitHub Actions がテストとビルドをして GitHub Pages へデプロイする。

| ファイル | 役割 |
|---|---|
| `src/logic.ts` | 合成ルール、問題の自動生成、ヒント。画面には依存しない |
| `src/stages.ts` `src/worker.ts` | 重い問題を裏で先に作る |
| `src/progress.ts` | 進み具合の保存 |
| `src/game.ts` | 盤面の状態。変化を Signal で知らせる |
| `src/cells/` | 画面の部品（cell のコンポーネント）。HTML の `js-*` クラスに結び付く |
| `src/road.ts` | 地図の道の座標 |
| `src/hero.ts` | 地図の上の自分。絵と、歩く・跳ぶ動き |
| `src/title.ts` | タイトル画面の絵と、大釜が爆発して地図へ飛び込む演出 |
| [docs/artwork.md](docs/artwork.md) | ゲーム内の絵の一覧、描画元、確認方法 |
| `docs/story.md` | 物語と設定（結末まで書いてある） |
| `src/plot.ts` `src/tale.ts` | 物語のどの頁をいつ見せるかと、本を開く処理 |
| `src/pages.ts` | 物語の挿絵 |
| `src/master.ts` | 師匠（ヒントをくれる錬金術師）の絵 |
| `src/rite.ts` | 円に入るまでの、自分の場面。いまは火の鳥が来る場面だけを使う（ほかの2通りは `ONLY` で戻せる） |
| `src/diorama.ts` | 問題の画面の下に置く小さな舞台。世界ごとの景色と住人 |
| `src/backdrop.ts` | 問題の画面の背景。世界ごとの夜空と遠景、地の底 |
| `src/world.ts` | 地図の絵。6つの世界の配置 |
| `src/scenery.ts` `src/life.ts` `src/lore.ts` | 絵の部品。景色と建物、人と生き物、物語（火の鳥・印・卵） |
| `src/ink.ts` | インク画の筆づかい |
| `src/enter.ts` | 問題に入るときの演出。自分が陣を呼び出して円に入り、画面が部品ごとに組み上がる |
| `src/rise.ts` | タイトルを開いたときに、工房が組み上がり、大釜が落ちてきて火が入る演出。`title.ts` の絵を部品に切り分けて使う |
| `src/studio.ts` | 開いて最初に出る KT3K STUDIO のロゴ |
| `src/unroll.ts` | 地図を出すときの演出。巻物が開き、景色が起き上がる |
| `src/show.ts` | クリアから次の問題へ進むまでの演出 |
| `src/act.ts` | 演出の土台。動きの管理と、タップでとばす処理 |
| `src/sound.ts` | 効果音。音声ファイルは使わず、その場で合成する。演出の中の音は `act.ts` の `cue()` で時刻を指定する |
| `src/swap.ts` | 言語を切り替えるときの暗転 |
| `src/i18n.ts` `src/locales/` | 表示する言語の選択と、15言語の文。言語を足すときは `locales/` にファイルを作り、`LANGS` に1行足す |
| `src/nav.ts` | 画面の切り替え |
| `src/main.ts` | 入口。部品の登録 |
