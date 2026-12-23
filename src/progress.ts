// 進み具合の保存と、どの問題が開いているか
import { DEBUG } from './debug.ts';
import { locate, type Move } from './logic.ts';

// 保存。moves を持っておき、再読み込みしても途中から続けられる
interface Save {
  n: number;                      // 最後に開いた問題の番号
  done: Record<string, 1>;        // クリア済み。キーは「コース-番号」
  moves: Move[];
}
const KEY = 'pyro-2';
export const S: Save = { n: 1, done: {}, moves: [] };
if (!DEBUG) try {
  const old = JSON.parse(localStorage.getItem(KEY) ?? 'null') || {};
  Object.assign(S, { n: old.n || 1, done: old.done || {}, moves: old.n && old.moves || [] });
} catch {}
export const save = () => { if (!DEBUG) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const keyOf = (n: number) => { const { course, no } = locate(n); return `${course}-${no}`; };
export const isDone = (n: number) => !!S.done[keyOf(n)];
export const markDone = (n: number) => { S.done[keyOf(n)] = 1; };
export const isOpen = (n: number) => DEBUG || n === 1 || isDone(n) || isDone(n - 1);
export const frontier = () => { let n = 1; while (isDone(n)) n++; return n; };   // まだ解いていない最初の問題
