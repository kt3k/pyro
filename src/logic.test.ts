// 実行: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import * as L from './logic.ts';
const { el } = L;

test('合成ルール', () => {
  assert.equal(L.merge(el(0, 3), el(0, 2)), el(0, 5));
  assert.equal(L.merge(el(0, 5), el(1, 2)), el(2, 3));
  assert.equal(L.merge(el(0, 2), el(1, 5)), el(2, 3));
  assert.equal(L.merge(el(0, 2), el(1, 2)), 0);
  assert.equal(L.merge(el(0, 5), el(0, 5)), -1);
});

test('隣同士だけ合成でき、浮いた元素は落ちる', () => {
  const s = [el(0, 1), 0, el(0, 2), el(1, 3)]; // 2×2
  assert.equal(L.play(s, 0, 3, 2), null);
  assert.deepEqual(L.play(s, 2, 3, 2), [0, 0, el(0, 1), el(2, 1)]);
});

test('どのステージも解ける', () => {
  for (const c of L.COURSES) {
    const N = c === 'basic' ? L.BASIC_COUNT : c === 'hard' ? 25 : 60;
    let ms = 0, max = 0;
    for (let no = 1; no <= N; no++) {
      const t = performance.now(), s = L.stage(c, no), d = performance.now() - t;
      ms += d; max = Math.max(max, d);
      const path = L.solve(s.cells, s.w, s.goal);
      assert.ok(path, `${c} ${no}`);
      let b = s.cells;
      for (const [i, j] of path) b = L.play(b, i, j, s.w)!;
      assert.ok(L.isClear(b, s.goal));
    }
    console.log(c, '平均', (ms / N).toFixed(0), 'ms 最大', max.toFixed(0), 'ms');
  }
});

test('同じ番号からは同じ問題ができる', () => {
  assert.deepEqual(L.stage('normal', 12), L.stage('normal', 12));
});

test('通し番号がコースに割り振られる', () => {
  const at = (n: number) => Object.values(L.locate(n)).join('-');
  assert.deepEqual([1, 10, 11, 30, 31, 60].map(at), ['basic-1', 'basic-10', 'easy-1', 'easy-20', 'normal-1', 'normal-30']);
  assert.deepEqual([61, 62, 63, 64, 65, 66, 67, 69].map(at),
    ['hard-1', 'hard-2', 'easy-21', 'hard-3', 'hard-4', 'normal-31', 'hard-5', 'easy-22']);
  assert.equal(new Set(Array.from({ length: 2000 }, (_, i) => at(i + 1))).size, 2000); // 同じ問題は二度出ない
});
