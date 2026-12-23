# Pyro

隣り合う架空の元素を2つずつ合成し、お題を満たせばクリアになるスマホ向けパズルの試作。

- 同じ形は足し算、違う形は引き算して残りの形になる。違う形で同じ数字なら両方消える
- 合成して下が空くと、上の元素が落ちる
- 地図の一本道でステージを選ぶ。クリアすると次が開く
- ステージは番号から自動生成され、必ず解ける

TypeScript と Vite で作っている。Node.js 22.18 以上が必要。

```sh
npm install
npm run dev     # 手元で動かす
npm test        # ルールと問題生成のテスト
npm run build   # 型検査をして dist/ に書き出す
```

`main` に push すると、GitHub Actions がテストとビルドをして GitHub Pages へデプロイする。

| ファイル | 役割 |
|---|---|
| `src/logic.ts` | 合成ルール、問題の自動生成、ヒント。画面には依存しない |
| `src/stages.ts` `src/worker.ts` | 重い問題を裏で先に作る |
| `src/progress.ts` | 進み具合の保存 |
| `src/board.ts` | 問題の画面と操作 |
| `src/map.ts` `src/world.ts` | 地図の道と、背景の絵 |
| `src/show.ts` | クリアから次の問題までの演出 |
| `src/main.ts` | 入口と画面の切り替え |
