// 物語の筋。始まりの4枚、世界の終わりごとの1枚、天球の手前でわかる真相、鳥を放した後の2枚、そして2周目からの1枚
import { DEBUG } from './debug.ts';
import { LAP, LEG } from './logic.ts';

const range = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => from + k);
export const PROLOGUE = range(0, 4), TRUTH = range(9, 12), FREED = range(12, 14), AGAIN = 14, CAUGHT = 15;   // CAUGHT は、鳥をつかまえてしまったときの1枚

// n 問目を初めて解いたときに見せる頁。なければ空
export const after = (n: number): number[] =>
  n === LAP - 1 ? TRUTH : n % LEG ? [] : n > LAP ? n % LAP ? [] : [AGAIN] : n === LAP ? FREED : [3 + n / LEG];
// n 問目まで解いた人が、読み返せる頁。つかまえた頁は、真相と、放した頁の間に挟む
export const read = (n: number, caught = false): number[] => {
  const seen = DEBUG ? range(0, AGAIN + 1) : [...PROLOGUE, ...range(1, Math.min(n, LAP * 2) + 1).flatMap(after)];
  return DEBUG || caught ? seen.flatMap(p => p === TRUTH[2] ? [p, CAUGHT] : [p]) : seen;
};
