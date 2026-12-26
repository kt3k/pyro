// 進み具合の保存と、どの問題が開いているか
import { DEBUG } from './debug.ts';
import { locate, type Move } from './logic.ts';

// 保存。moves を持っておき、再読み込みしても途中から続けられる
interface Save {
  n: number;                      // 最後に開いた問題の番号
  done: Record<string, 1>;        // クリア済み。キーは「コース-番号」
  moves: Move[];
  used: Record<string, number>;   // まだ解いていない問題で、もらったヒントの数
  told?: 1;                       // 物語の始まりを、もう見たか
}
const KEY = 'pyro-2';
export const S: Save = { n: 1, done: {}, moves: [], used: {} };
if (!DEBUG) try {
  const old = JSON.parse(localStorage.getItem(KEY) ?? 'null') || {};
  Object.assign(S, { n: old.n || 1, done: old.done || {}, moves: old.n && old.moves || [], used: old.used || {}, told: old.told });
} catch {}
export const save = () => { if (!DEBUG) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const keyOf = (n: number) => { const { course, no } = locate(n); return `${course}-${no}`; };
export const isDone = (n: number) => !!S.done[keyOf(n)];
export const markDone = (n: number) => { S.done[keyOf(n)] = 1; delete S.used[keyOf(n)]; };
export const used = (n: number) => S.used[keyOf(n)] || 0;
export const use = (n: number) => { S.used[keyOf(n)] = used(n) + 1; save(); };
export const reach = (n: number) => { S.done = {}; S.used = {}; for (let k = 1; k < n; k++) markDone(k); };   // 開発用。n 問目の手前まで解いたことにする
export const isOpen = (n: number) => DEBUG || n === 1 || isDone(n) || isDone(n - 1);
export const frontier = () => { let n = 1; while (isDone(n)) n++; return n; };   // まだ解いていない最初の問題
