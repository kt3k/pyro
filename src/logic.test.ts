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

test('岩は動かず、合成できず、上に元素が積もる', () => {
  const s = [el(0, 1), 0, L.ROCK, el(0, 2), el(1, 2), el(1, 3)]; // 2×3
  assert.equal(L.play(s, 0, 2, 2), null);
  assert.equal(L.play(s, 4, 2, 2), null);
  assert.deepEqual(L.fallMap([el(0, 1), 0, L.ROCK, 0, 0, 0], 2), [0, -1, 2, -1, -1, -1]);
  assert.ok(L.isClear([0, 0, L.ROCK, 0, 0, 0], 0));
  assert.ok(L.isClear([0, 0, L.ROCK, 0, el(0, 5), 0], el(0, 5)));
});

test('蔦のからんだ元素は動かせず、隣の合成でほどける', () => {
  const t = el(1, 3) + L.VINE;
  assert.deepEqual(L.moves([t, el(0, 1)], 2), []);
  assert.deepEqual(L.play([el(0, 1), el(0, 2), t], 0, 1, 3), [0, el(0, 3), el(1, 3)]);   // 重ねた先の隣だけ
  assert.deepEqual(L.play([el(0, 1), el(0, 2), t], 1, 0, 3), [el(0, 3), 0, t]);
  assert.deepEqual(L.fallMap([t, 0], 1), [-1, 0]);           // 落ちはする
  assert.ok(!L.isClear([t], el(1, 3)));
});

test('水銀は、相手と同じ形になって足し算になる', () => {
  const q = (n: number) => el(L.QUICK, n);
  assert.equal(L.merge(q(2), el(1, 3)), el(1, 5));
  assert.equal(L.merge(el(2, 3), q(3)), el(2, 6));
  assert.equal(L.merge(q(1), q(2)), q(3));
  assert.equal(L.merge(q(6), el(0, 5)), -1);
});

test('どの問題も解ける', () => {
  let max = 0;
  for (let n = 1; n <= 200; n++) {
    const t = performance.now(), s = L.stage(n);
    max = Math.max(max, performance.now() - t);
    for (const goal of s.caught ? [s.goal, s.caught] : [s.goal]) {
      const path = L.solve(s.cells, s.w, goal);
      assert.ok(path, String(n));
      let b = s.cells;
      for (const [i, j] of path) b = L.play(b, i, j, s.w)!;
      assert.ok(L.isClear(b, goal));
    }
  }
  console.log('最大', max.toFixed(0), 'ms');
});

test('難しさは坂道になり、「全部消す」が混ざる', () => {
  const all = Array.from({ length: L.LAP * 2 }, (_, k) => L.stage(k + 1));
  const mean = all.map(s => L.ease(s.cells, s.w).get(s.goal)!);
  const world = (k: number) => mean.slice(k * L.LEG, (k + 1) * L.LEG).reduce((a, b) => a + b) / L.LEG;
  for (let k = 1; k < 6; k++) assert.ok(world(k) < world(k - 1) && world(k) > world(k - 1) * .4, `世界${k + 1}`);
  const none = all.filter(s => !s.goal).length / all.length;
  assert.ok(none > .2 && none < .45, String(none));
  assert.deepEqual(all.flatMap((s, k) => s.caught ? [k + 1] : []), [60]);
  assert.deepEqual(all.flatMap((s, k) => s.cells.includes(L.ROCK) && k % L.LAP >= L.LEG ? [k + 1] : []), []);   // 岩は海だけ
  const has = (test: (v: number) => boolean) => new Set(all.flatMap((s, k) => s.cells.some(test) ? [Math.floor(k % L.LAP / L.LEG)] : []));
  assert.deepEqual([...has(L.tied)], [1]);                  // 蔦は森、水銀は都だけ
  assert.deepEqual([...has(v => v < L.ROCK && L.fam(v) === L.QUICK)], [3]);
  assert.ok(all.every(s => !s.goal || L.fam(s.goal) < L.QUICK));
  assert.deepEqual([6, 12, 32].map(n => L.stage(n).tip), ['tip5', 'tip6', 'tip7']);
  for (const s of all) s.cells.forEach((v, i) => assert.ok(v !== L.ROCK || s.cells[i - s.w]));   // 岩の上には元素がある
  for (const n of [6, 8, 10]) assert.ok(L.stage(n).cells.includes(L.ROCK));
});

test('同じ番号からは同じ問題ができる', () => {
  assert.deepEqual(L.stage(42), L.stage(42));
});

test('保存に使う名前は、前の版から変わらない', () => {
  const at = (n: number) => Object.values(L.locate(n)).join('-');
  assert.deepEqual([1, 10, 11, 30, 31, 60].map(at), ['basic-1', 'basic-10', 'easy-1', 'easy-20', 'normal-1', 'normal-30']);
  assert.deepEqual([61, 62, 63, 64, 65, 66, 67, 69].map(at),
    ['hard-1', 'hard-2', 'easy-21', 'hard-3', 'hard-4', 'normal-31', 'hard-5', 'easy-22']);
  assert.equal(new Set(Array.from({ length: 2000 }, (_, i) => at(i + 1))).size, 2000); // 同じ問題は二度出ない
});
