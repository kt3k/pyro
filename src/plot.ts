// 物語の筋。始まりの4枚、世界の終わりごとの1枚、天球でわかる真相、そして2周目からの1枚
import { DEBUG } from './debug.ts';

const LEG = 10, LAP = LEG * 6;                         // 1つの世界の問題数と、1周の問題数
const range = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => from + k);
export const PROLOGUE = range(0, 4), TRUTH = range(9, 14), AGAIN = 14;

// n 問目を初めて解いたときに見せる頁。なければ空
export const after = (n: number): number[] =>
  n % LEG ? [] : n > LAP ? n % LAP ? [] : [AGAIN] : n === LAP ? TRUTH : [3 + n / LEG];
// n 問目まで解いた人が、読み返せる頁
export const read = (n: number): number[] => DEBUG ? range(0, AGAIN + 1)
  : [...PROLOGUE, ...range(1, Math.min(n, LAP * 2) / LEG + 1 | 0).flatMap(k => after(k * LEG))];
