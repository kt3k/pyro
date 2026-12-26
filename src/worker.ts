// 頼まれた番号の問題を裏で作って返す
import { stage } from './logic.ts';

self.onmessage = ({ data: n }: MessageEvent<number>) => {
  self.postMessage([n, stage(n)]);
};
