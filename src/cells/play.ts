// 問題の画面のうち、陣のまわりの部品
import type { Context } from '@kt3k/cell';
import { NAMES, label, sprite } from '../elements.ts';
import { game, hint, load, message } from '../game.ts';
import * as L from '../logic.ts';

export function Nav({ on, query, subscribe }: Context) {
  on('click', '#back', () => history.back());
  subscribe(game, g => { if (g) query('#no')!.textContent = `第${g.no}問` + (g.done ? ' ✓' : ''); });
}

export function Goal({ el, subscribe }: Context) {
  let run = 0;
  subscribe(game, g => {
    if (!g || g.run === run) return;
    run = g.run;
    const { goal } = g.stage;
    el.innerHTML = goal
      ? `${sprite(goal)}<div>お題<b>${label(goal)}を1つだけ残す</b>${NAMES[goal - 1]}</div>`
      : '<div>お題<b>全部消す</b>盤面に何も残さない</div>';
  });
}

export function Message({ el, subscribe }: Context) {
  subscribe(message, t => { el.textContent = t; });
}

export function Tools({ el, on, query, subscribe }: Context) {
  const reset = query<HTMLButtonElement>('#reset')!;
  on('click', '#reset', () => load());
  on('click', '#hint', hint);
  subscribe(game, g => {
    if (!g) return;
    reset.disabled = !g.count;
    reset.classList.toggle('stuck', g.stuck);
    el.classList.toggle('off', g.won);
  });
}

const RULES: [number, number, string][] = [
  [L.el(0, 3), L.el(0, 2), '同じ形は足し算'],
  [L.el(0, 5), L.el(1, 2), '違う形は引き算、<br>残りの形になる'],
  [L.el(0, 2), L.el(1, 2), '違う形で同じ数字は<br>両方消える'],
];
export const Rules = () => RULES.map(([a, b, t]) => { const r = L.merge(a, b); return `<li>${sprite(a)}＋${sprite(b)}＝${r ? sprite(r) : 'なし'}<span>${t}</span></li>`; }).join('');
