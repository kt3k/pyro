import assert from 'node:assert/strict';
import test from 'node:test';
import { after, read } from './plot.ts';

test('世界の終わりごとに物語が進み、天球の終わりの手前で真相がわかる', () => {
  assert.deepEqual([1, 9, 11, 58, 61, 70, 119].flatMap(after), []);
  assert.deepEqual([10, 20, 30, 40, 50].map(after), [[4], [5], [6], [7], [8]]);
  assert.deepEqual([after(59), after(60), after(120), after(180)], [[9, 10, 11], [12, 13], [14], [14]]);
});

test('読み返せるのは、見たことのある頁だけ', () => {
  const upTo = (n: number) => Array.from({ length: n }, (_, k) => k);
  assert.deepEqual([0, 9, 10, 58, 59, 60, 119, 120, 500].map(n => read(n).length), [4, 4, 5, 9, 12, 14, 14, 15, 15]);
  assert.deepEqual(read(500), upTo(15));
  assert.deepEqual(read(59, true).slice(-2), [11, 15]);     // 鳥をつかまえた頁は、真相のすぐ後
  assert.deepEqual(read(60, true).slice(-4), [11, 15, 12, 13]);
});
