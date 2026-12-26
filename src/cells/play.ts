// 問題の画面のうち、陣のまわりの部品
import type { Context } from '@kt3k/cell';
import { NAMES, label, sprite } from '../elements.ts';
import { asking, game, message, spoken } from '../game.ts';
import { say } from '../i18n.ts';
import { egg } from '../lore.ts';
import * as L from '../logic.ts';

const EGG = `<svg viewBox="-20 -30 40 36" aria-hidden="true">${egg}</svg>`;

export function Nav({ query, subscribe }: Context) {
  subscribe(game, g => { if (g) query('#no')!.textContent = say('stage', { n: g.no }) + (g.done ? ' ✓' : ''); });
}

export function Goal({ el, subscribe }: Context) {
  let run = 0;
  subscribe(game, g => {
    if (!g || g.run === run) return;
    run = g.run;
    const { goal, caught } = g.stage;
    el.classList.toggle('fork', !!caught);
    el.innerHTML = caught
      ? `<div>${sprite(caught)}<b>${say('take')}</b>${say('only', { x: label(caught) })}</div><div>${EGG}<b>${say('free')}</b>${say('none')}</div>`
      : goal
      ? `${sprite(goal)}<div>${say('goal')}<b>${say('only', { x: label(goal) })}</b>${NAMES[goal - 1]}</div>`
      : `<div>${say('goal')}<b>${say('none')}</b>${say('noneSub')}</div>`;
  });
}

export function Message({ el, subscribe }: Context) {
  subscribe(message, t => { el.innerHTML = '<span></span>'; el.firstElementChild!.textContent = t; });
  subscribe(spoken, v => { el.classList.toggle('said', v); });
}

export function Tools({ el, on, query, subscribe }: Context) {
  const resign = query<HTMLButtonElement>('#resign')!;
  on('click', '#resign', () => asking.update(!asking.get()));
  subscribe(asking, v => resign.setAttribute('aria-expanded', v + ''));
  subscribe(game, g => {
    if (!g) return;
    resign.disabled = g.stuck;                             // 手詰まりのときは、もう中央に出ている
    el.classList.toggle('off', g.won);
  });
}

const RULES: [number, number, string][] = [
  [L.el(0, 3), L.el(0, 2), say('r1')],
  [L.el(0, 5), L.el(1, 2), say('r2')],
  [L.el(0, 2), L.el(1, 2), say('r3')],
];
export const Rules = () => RULES.map(([a, b, t]) => { const r = L.merge(a, b); return `<li><i dir="ltr">${sprite(a)}+${sprite(b)}=${r ? sprite(r) : `<em>${say('nothing')}</em>`}</i><span>${t}</span></li>`; }).join('');
