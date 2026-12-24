import assert from 'node:assert/strict';
import test from 'node:test';
import { after, read } from './plot.ts';

test('世界の終わりごとに物語が進み、60問目で真相がわかる', () => {
  assert.deepEqual([1, 9, 11, 59, 61, 70, 119].flatMap(after), []);
  assert.deepEqual([10, 20, 30, 40, 50].map(after), [[4], [5], [6], [7], [8]]);
  assert.deepEqual([after(60), after(120), after(180)], [[9, 10, 11, 12, 13], [14], [14]]);
});

test('読み返せるのは、見たことのある頁だけ', () => {
  const upTo = (n: number) => Array.from({ length: n }, (_, k) => k);
  assert.deepEqual([0, 9, 10, 59, 60, 119, 120, 500].map(n => read(n).length), [4, 4, 5, 9, 14, 14, 15, 15]);
  assert.deepEqual(read(500), upTo(15));
});
