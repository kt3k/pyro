// 物語の本を開く。中身の画面は cells/tale.ts
import { Signal } from '@kt3k/cell';

// 開いている本。cue は演出の途中で開いたとき
export const open = new Signal<{ pages: number[]; at: number; cue: boolean; done: () => void } | null>(null);
// 本を開き、読み終わるか閉じられるまで待つ
export const tell = (pages: number[], { cue = true, at = 0 } = {}) =>
  pages.length ? new Promise<void>(done => open.update({ pages, at, cue, done })) : Promise.resolve();
