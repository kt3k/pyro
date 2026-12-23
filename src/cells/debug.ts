import type { Context } from '@kt3k/cell';
import { DEBUG } from '../debug.ts';
import { look, node } from '../road.ts';
import { HEIGHT, PATH, names, scenes } from '../world.ts';

// 世界へ飛ぶボタンと、6つの世界を並べて眺める一覧
export function Debug({ el, on, query }: Context) {
  if (!DEBUG) return;
  el.hidden = false;
  on('click', '[data-go]', e => {
    query('#atlas')?.remove();
    look(node(+(e.target as Element).closest<HTMLElement>('[data-go]')!.dataset.go!)!);
  });
  on('click', '[data-all]', () => {
    const k = Math.min(innerWidth / 3 / 400, innerHeight / 2 / HEIGHT);
    el.insertAdjacentHTML('beforeend', `<div id="atlas">${names.map((name, n) =>
      `<button data-go="${n * PATH.length + 4}" aria-label="${name}" style="width:${400 * k}px;height:${HEIGHT * k}px"><div style="width:400px;height:${HEIGHT}px;transform:scale(${k})">${scenes(1, n)}</div></button>`).join('')}</div>`);
  });
  return names.map((name, k) => `<button data-go="${k * PATH.length + 4}">${name}</button>`).reverse().join('') + '<button data-all>一覧</button>';
}
