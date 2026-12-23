// 頼まれた番号の問題を裏で作って返す
import { locate, stage } from './logic.ts';

self.onmessage = ({ data: n }: MessageEvent<number>) => {
  const { course, no } = locate(n);
  self.postMessage([n, stage(course, no)]);
};
