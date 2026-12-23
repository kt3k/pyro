// 問題の用意。一度作ったものは覚えておく
import { locate, stage, type Stage } from './logic.ts';

const made = new Map<number, Stage>();
export const stageOf = (n: number): Stage => {
  if (!made.has(n)) { const { course, no } = locate(n); made.set(n, stage(course, no)); }
  return made.get(n)!;
};
// 重い問題は、演出が止まらないように裏の Worker で先に作っておく。使えなければ始めるときに作る
let maker: Worker | null = null;
try {
  maker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  maker.onmessage = ({ data: [n, st] }: MessageEvent<[number, Stage]>) => { if (!made.has(n)) made.set(n, st); };
} catch {}
export const prepare = (n: number) => { if (maker && !made.has(n)) maker.postMessage(n); };
